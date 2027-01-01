import { dials } from "@/config/dials";
import "server-only";

import {
  handoverStatusFor,
  isDeliveryMethod,
  isOrderStatus,
  type DeliveryMethod,
  type OrderStatus,
} from "@/features/admin/lib/order-status";
import { moveOrderStatus } from "@/features/admin/lib/orders";
import { createAdminClient } from "@/lib/supabase/admin";

import { computeInsights, type Insights } from "./insights";
import {
  isProductionStage,
  type OrderStage,
  type ProductionStage,
} from "./order-stage";
import { computeProfit, PROFIT_STATUSES, type Profit } from "./profit";
import { computeStats, type Stats } from "./stats";

export type Purchase = {
  id: string;
  status: OrderStatus;
  productionStage: ProductionStage | null;
  deliveryMethod: DeliveryMethod;
  customerName: string | null;
  customerEmail: string | null;
  /** The address on one line, for a shipped order. */
  shipTo: string | null;
  /** The same address a line at a time, for printing. */
  shipLines: string[];
  amountCents: number | null;
  createdAt: string;
  items: {
    id: string;
    name: string;
    size: string;
    quantity: number;
    /** Null when the product row is gone. */
    slug: string | null;
  }[];
};

export type PurchaseLog = {
  purchases: Purchase[];
  /** False until the production_stage migration has been run. */
  stagesReady: boolean;
};

const SELECT =
  "id, status, delivery_method, customer_name, customer_email, shipping_address, amount_total_cents, created_at, order_items(id, product_name, size, quantity, products(slug))";
const STAGED_SELECT =
  "id, status, production_stage, delivery_method, customer_name, customer_email, shipping_address, amount_total_cents, created_at, order_items(id, product_name, size, quantity, products(slug))";

// Postgres "undefined column": the production_stage migration has not been run.
// The log still has to load, so it is read without the column.
const MISSING_COLUMN = "42703";

const LIST_LIMIT = 200;

// Orders kept out of the log and the profit figures at the founder's request:
// the test orders from before and during launch, and (the last id) a real $20
// Sleep Shirt order, the first from @fourdollarsatthesomethingestate, removed
// 2026-12-07. Hidden, not deleted: they are still in the database, Stripe and
// the admin. Remove an id to bring that order back.
const HIDDEN_ORDER_IDS = new Set([
  "19cdc7c1-05b9-46a2-91d8-83f14836b1a1",
  "434b96da-6eb5-46ba-b44c-eef1e9ae34e4",
  "acb8a677-30e5-4598-b658-dc65b211374f",
  "87fea8ea-deec-4f22-8485-fac2b928e41d",
  "5bb64175-77b1-40fb-905e-058a2b03da6c",
  "20b92e49-6dec-49b9-8cc2-99017864cea2",
]);

// Paid for as shipping but handed over in person, per the founder: Penelope
// Arredondo's order. Stork reads these as pickups, so they drop off the label
// maker and carry no postage cost. The database and the admin still say ship.
const PICKUP_ORDER_IDS = new Set(["e47a2686-f734-42f3-b84c-f248b83b7caf"]);

// The other way round: paid for as a pickup but to be sent, per the founder:
// Amber's order. Checkout took no address for it, so Stork has none to show,
// and it carries the postage cost.
const SHIP_ORDER_IDS = new Set(["0e234f89-5a22-4054-b005-6562b6dc532c"]);

const deliveryMethodOf = (row: { id: string; delivery_method: string }) => {
  if (PICKUP_ORDER_IDS.has(row.id)) return "pickup";
  return SHIP_ORDER_IDS.has(row.id) ? "shipping" : row.delivery_method;
};

// An order the founder has called finished reads as handed over, in Stork only:
// the database and the admin keep what they had.
const statusOf = (row: {
  status: string;
  delivery_method: string;
  id: string;
  created_at: string;
}) =>
  row.status === "paid" &&
  Date.parse(row.created_at) <= Date.parse(dials.storkCompletedThrough)
    ? deliveryMethodOf(row) === "shipping"
      ? "fulfilled"
      : "picked_up"
    : row.status;

type Row = {
  id: string;
  status: string;
  production_stage?: string | null;
  delivery_method: string;
  customer_name: string | null;
  customer_email: string | null;
  shipping_address: unknown;
  amount_total_cents: number | null;
  created_at: string;
  order_items:
    | {
        id: string;
        product_name: string;
        size: string;
        quantity: number;
        products: { slug: string } | null;
      }[]
    | null;
};

/** `null` means the read failed -- never an empty list, which reads as "no sales". */
export async function getPurchaseLog(): Promise<PurchaseLog | null> {
  try {
    const supabase = createAdminClient();
    // A log of payments, so abandoned checkouts (pending) stay out.
    const read = (select: string) =>
      supabase
        .from("orders")
        .select(select)
        .neq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(LIST_LIMIT);

    const staged = await read(STAGED_SELECT);
    const stagesReady = staged.error?.code !== MISSING_COLUMN;
    const { data, error } = stagesReady ? staged : await read(SELECT);
    if (error) {
      console.error("[STORK_LOG]", error.code, error.message);
      return null;
    }

    return {
      purchases: ((data ?? []) as unknown as Row[])
        .filter((row) => !HIDDEN_ORDER_IDS.has(row.id))
        .map(toPurchase),
      stagesReady,
    };
  } catch (error) {
    console.error("[STORK_LOG]", error);
    return null;
  }
}

type ProfitRow = {
  created_at: string;
  id: string;
  status: string;
  delivery_method: string;
  amount_total_cents: number | null;
  stripe_checkout_session_id: string | null;
  order_items:
    | {
        id: string;
        product_name: string;
        size: string;
        quantity: number;
        unit_price_cents: number;
        products: { slug: string } | null;
      }[]
    | null;
};

/**
 * Its own read rather than the log's rows: the log stops at `LIST_LIMIT`, and
 * profit is over every sale. The orders hidden from the log are left out here
 * too, so the figures add up to what is listed. `null` means the read failed.
 */
export async function getProfit(): Promise<Profit | null> {
  try {
    const supabase = createAdminClient();
    const [{ data, error }, catalog] = await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, status, created_at, delivery_method, amount_total_cents, stripe_checkout_session_id, order_items(id, product_name, size, quantity, unit_price_cents, products(slug))",
        )
        .in("status", PROFIT_STATUSES),
      supabase
        .from("products")
        .select("slug, name, price_cents, active")
        .order("sort_order"),
    ]);
    const failure = error ?? catalog.error;
    if (failure) {
      console.error("[STORK_PROFIT]", failure.code, failure.message);
      return null;
    }

    return computeProfit(
      ((data ?? []) as unknown as ProfitRow[])
        .filter((row) => !HIDDEN_ORDER_IDS.has(row.id))
        .map((row) => ({
          id: row.id,
          delivered: ["fulfilled", "picked_up"].includes(statusOf(row)),
          deliveryMethod: deliveryMethodOf(row),
          amountCents: row.amount_total_cents,
          stripeSessionId: row.stripe_checkout_session_id,
          items: (row.order_items ?? []).map((item) => ({
            id: item.id,
            size: item.size,
            slug: item.products?.slug ?? null,
            name: item.product_name,
            quantity: item.quantity,
            unitPriceCents: item.unit_price_cents,
          })),
        })),
      (catalog.data ?? []).map((product) => ({
        slug: product.slug as string,
        name: product.name as string,
        priceCents: product.price_cents as number,
        active: product.active as boolean,
      })),
    );
  } catch (error) {
    console.error("[STORK_PROFIT]", error);
    return null;
  }
}

type StatsRow = {
  id: string;
  delivery_method: string;
  customer_name: string | null;
  customer_email: string | null;
  shipping_address: unknown;
  stripe_checkout_session_id: string | null;
  order_items:
    | {
        product_name: string;
        size: string;
        quantity: number;
        products: { slug: string } | null;
      }[]
    | null;
};

/** Over every sale, hidden and test orders left out. `null` means the read failed. */
export async function getStats(): Promise<Stats | null> {
  try {
    const { data, error } = await createAdminClient()
      .from("orders")
      .select(
        "id, delivery_method, customer_name, customer_email, shipping_address, stripe_checkout_session_id, order_items(product_name, size, quantity, products(slug))",
      )
      .in("status", PROFIT_STATUSES);
    if (error) {
      console.error("[STORK_STATS]", error.code, error.message);
      return null;
    }

    return computeStats(
      ((data ?? []) as unknown as StatsRow[])
        .filter(
          (row) =>
            !HIDDEN_ORDER_IDS.has(row.id) &&
            !row.stripe_checkout_session_id?.startsWith("cs_test_"),
        )
        .map((row) => ({
          email: row.customer_email,
          name: row.customer_name,
          shipped: deliveryMethodOf(row) === "shipping",
          state: toState(row.shipping_address),
          items: (row.order_items ?? []).map((item) => ({
            name: item.product_name,
            slug: item.products?.slug ?? null,
            size: item.size,
            quantity: item.quantity,
          })),
        })),
    );
  } catch (error) {
    console.error("[STORK_STATS]", error);
    return null;
  }
}

/**
 * Paid orders and live checkouts never paid for. `null` means the read failed.
 */
export async function getInsights(): Promise<Insights | null> {
  try {
    const { data, error } = await createAdminClient()
      .from("orders")
      .select(
        "id, status, delivery_method, created_at, stripe_checkout_session_id, order_items(product_name, quantity)",
      )
      .in("status", [...PROFIT_STATUSES, "pending"]);
    if (error) {
      console.error("[STORK_INSIGHTS]", error.code, error.message);
      return null;
    }

    return computeInsights(
      (data ?? [])
        .filter(
          (row) =>
            !HIDDEN_ORDER_IDS.has(row.id) &&
            !row.stripe_checkout_session_id?.startsWith("cs_test_"),
        )
        .map((row) => ({
          paid: row.status !== "pending",
          shipped: deliveryMethodOf(row) === "shipping",
          createdAt: row.created_at,
          items: (row.order_items ?? []).map((item) => ({
            name: item.product_name,
            quantity: item.quantity,
          })),
        })),
    );
  } catch (error) {
    console.error("[STORK_INSIGHTS]", error);
    return null;
  }
}

export type VisitStats = {
  visits: number;
  /** Seconds one person spends on the site in one sitting, on average. */
  averageSitting: number;
  pages: { path: string; visits: number; averageSeconds: number }[];
};

/** `null` until the page_visits migration has been run, or if the read fails. */
export async function getVisitStats(): Promise<VisitStats | null> {
  try {
    const supabase = createAdminClient();
    const [pages, sittings] = await Promise.all([
      supabase.rpc("page_time_stats"),
      supabase.rpc("sitting_stats").single(),
    ]);
    const failure = pages.error ?? sittings.error;
    if (failure) {
      console.error("[STORK_VISITS]", failure.code, failure.message);
      return null;
    }
    const total = sittings.data as {
      sittings: number;
      average_seconds: number;
    };
    return {
      visits: Number(total.sittings),
      averageSitting: Number(total.average_seconds),
      pages: (
        (pages.data ?? []) as {
          path: string;
          visits: number;
          average_seconds: number;
        }[]
      ).map((row) => ({
        path: row.path,
        visits: Number(row.visits),
        averageSeconds: Number(row.average_seconds),
      })),
    };
  } catch (error) {
    console.error("[STORK_VISITS]", error);
    return null;
  }
}

/** The people typed in by state. `null` until the state_buyers migration has
 * been run, or if the read fails. */
export async function getAddedStates(): Promise<Record<string, number> | null> {
  try {
    const { data, error } = await createAdminClient()
      .from("state_buyers")
      .select("code, people");
    if (error) {
      console.error("[STORK_STATES]", error.code, error.message);
      return null;
    }
    return Object.fromEntries(
      (data ?? []).map((row) => [row.code as string, row.people as number]),
    );
  } catch (error) {
    console.error("[STORK_STATES]", error);
    return null;
  }
}

/** Sets a state's typed-in number; zero takes the entry away. */
export async function saveAddedState(
  code: string,
  people: number,
): Promise<boolean> {
  try {
    const table = createAdminClient().from("state_buyers");
    const { error } =
      people === 0
        ? await table.delete().eq("code", code)
        : await table.upsert({
            code,
            people,
            updated_at: new Date().toISOString(),
          });
    if (error) console.error("[STORK_STATES]", error.code, error.message);
    return !error;
  } catch (error) {
    console.error("[STORK_STATES]", error);
    return false;
  }
}

// The same two shapes toAddressLine reads.
function toState(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const outer = value as Record<string, unknown>;
  const source = (
    outer.address && typeof outer.address === "object" ? outer.address : outer
  ) as Record<string, unknown>;
  return typeof source.state === "string" ? source.state : null;
}

export async function getPurchase(id: string): Promise<Purchase | null> {
  try {
    const { data, error } = await createAdminClient()
      .from("orders")
      .select(STAGED_SELECT)
      .eq("id", id)
      .maybeSingle();
    if (error) {
      console.error("[STORK_PURCHASE]", error.code, error.message);
      return null;
    }
    return data ? toPurchase(data as unknown as Row) : null;
  } catch (error) {
    console.error("[STORK_PURCHASE]", error);
    return null;
  }
}

/**
 * Writes one stage move. Delivering (and undoing it) is a status change; the
 * steps before it only touch production_stage, guarded on what it was so a
 * double tap cannot apply twice.
 */
export async function moveStage(
  purchase: Purchase,
  from: OrderStage,
  to: OrderStage,
): Promise<boolean> {
  if (to === "delivered") {
    const handover = handoverStatusFor(purchase.deliveryMethod);
    return moveOrderStatus(purchase.id, "paid", handover);
  }
  if (from === "delivered") {
    return moveOrderStatus(purchase.id, purchase.status, "paid");
  }

  try {
    const update = createAdminClient()
      .from("orders")
      .update({
        production_stage: to === "to_do" ? null : to,
        updated_at: new Date().toISOString(),
      })
      .eq("id", purchase.id)
      .eq("status", "paid");
    const { data, error } = await (
      from === "to_do"
        ? update.is("production_stage", null)
        : update.eq("production_stage", from)
    ).select("id");

    if (error) {
      console.error("[STORK_STAGE]", error.code, error.message);
      return false;
    }
    return (data?.length ?? 0) > 0;
  } catch (error) {
    console.error("[STORK_STAGE]", error);
    return false;
  }
}

function toPurchase(row: Row): Purchase {
  const method = deliveryMethodOf(row);
  const status = statusOf(row);
  const deliveryMethod = isDeliveryMethod(method) ? method : "pickup";
  return {
    id: row.id,
    status: isOrderStatus(status) ? status : "pending",
    productionStage: isProductionStage(row.production_stage)
      ? row.production_stage
      : null,
    deliveryMethod,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    shipTo:
      deliveryMethod === "shipping"
        ? toAddressLine(row.shipping_address)
        : null,
    shipLines:
      deliveryMethod === "shipping"
        ? toAddressLines(row.shipping_address, row.customer_name)
        : [],
    amountCents: row.amount_total_cents,
    createdAt: row.created_at,
    items: (row.order_items ?? []).map((item) => ({
      id: item.id,
      name: item.product_name,
      size: item.size,
      quantity: item.quantity,
      slug: item.products?.slug ?? null,
    })),
  };
}

function toAddressLines(value: unknown, fallbackName: string | null) {
  if (!value || typeof value !== "object") return [];
  const outer = value as Record<string, unknown>;
  const source = (
    outer.address && typeof outer.address === "object" ? outer.address : outer
  ) as Record<string, unknown>;
  const text = (part: unknown) => (typeof part === "string" ? part.trim() : "");
  const cityState = [text(source.city), text(source.state)]
    .filter(Boolean)
    .join(", ");

  return [
    text(outer.name) || text(fallbackName),
    text(source.line1),
    text(source.line2),
    [cityState, text(source.postal_code) || text(source.postalCode)]
      .filter(Boolean)
      .join(" "),
  ].filter(Boolean);
}

// Stripe stores either the address itself or `{ name, address }`.
function toAddressLine(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const outer = value as Record<string, unknown>;
  const source = (
    outer.address && typeof outer.address === "object" ? outer.address : outer
  ) as Record<string, unknown>;
  const line = [
    outer.name,
    source.line1,
    source.line2,
    source.city,
    source.state,
    source.postal_code,
  ]
    .filter((part): part is string => typeof part === "string" && part !== "")
    .join(", ");
  return line || null;
}
