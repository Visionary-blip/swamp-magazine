import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

// PostgREST answers at most 1000 rows a request, so the whole list is read a
// page at a time: "everyone" must not quietly stop at the thousandth.
const PAGE_SIZE = 1000;

export type PulseSubscriber = {
  id: string;
  email: string;
  phone: string | null;
  unsubscribed: boolean;
  createdAt: string;
};

/** Everyone who signed up, newest first. `null` means the read failed. */
export async function getPulseList(): Promise<PulseSubscriber[] | null> {
  try {
    const supabase = createAdminClient();
    const people: PulseSubscriber[] = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      const { data, error } = await supabase
        .from("subscribers")
        .select("id, email, phone, unsubscribed_at, created_at")
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, from + PAGE_SIZE - 1);
      if (error) {
        console.error("[STORK_PULSE]", error.code, error.message);
        return null;
      }
      people.push(
        ...data.map((row) => ({
          id: row.id as string,
          email: row.email as string,
          phone: row.phone as string | null,
          unsubscribed: row.unsubscribed_at !== null,
          createdAt: row.created_at as string,
        })),
      );
      if (data.length < PAGE_SIZE) return people;
    }
  } catch (error) {
    console.error("[STORK_PULSE]", error);
    return null;
  }
}
