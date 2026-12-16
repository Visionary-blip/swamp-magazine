import { visitSchema } from "@/features/analytics/lib/visit";
import { createAdminClient } from "@/lib/supabase/admin";

// A route rather than a server action: the report is sent with sendBeacon as the
// page is being closed. Always answers empty; nothing waits for it.
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  const body = await request.json().catch(() => null);
  const visit = visitSchema.safeParse(body);
  if (!visit.success) return done;

  const { error } = await createAdminClient().from("page_visits").upsert({
    id: visit.data.id,
    sitting_id: visit.data.sittingId,
    path: visit.data.path,
    seconds: visit.data.seconds,
  });
  if (error) console.error("[VISIT]", error.code, error.message);
  return done;
}
