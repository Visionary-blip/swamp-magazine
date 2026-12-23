import type { NextRequest } from "next/server";

import { isPageLoad, SITE_PASS_COOKIE } from "@/lib/site-pass";
import { updateAdminSession } from "@/lib/supabase/proxy";

// Next 16 renamed the `middleware` file convention to `proxy`; `middleware.ts`
// still runs but warns on every build, so the new name is used here.
export async function proxy(request: NextRequest) {
  // The closed site asks for its password on every load: a reload (or a typed
  // or followed-in address) forgets the pass, while moving around inside the
  // loaded site keeps it. Dropped from the request too, so this very render is
  // already locked.
  const relock =
    isPageLoad(request.headers) && request.cookies.has(SITE_PASS_COOKIE);
  if (relock) request.cookies.delete(SITE_PASS_COOKIE);

  const response = await updateAdminSession(request);
  if (relock) response.cookies.delete(SITE_PASS_COOKIE);
  return response;
}

export const config = {
  // Every page, so no page can be reloaded without forgetting the pass; files
  // and API routes are left alone. Off /admin only a signed-in admin costs a
  // Supabase call (they preview the closed site).
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
