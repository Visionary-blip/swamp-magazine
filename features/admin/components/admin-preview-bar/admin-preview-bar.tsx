import Link from "next/link";

import { adminRoutes } from "../../lib/admin-routes";
import { getStorefrontView } from "../../lib/storefront-mode";

// INVENTED copy, for the founder's review. The wording is the working line
// from SCOPE.md O-B; he has not signed it off (dial `adminPreviewBannerCopy`).
const previewCopy = "PREVIEWING. VISITORS SEE COMING SOON";
const backToAdminCopy = "ADMIN";

/**
 * Tells a signed-in admin that the store on screen is a preview. The preview
 * bypass makes the storefront look identical in both modes for the one person
 * who flips the mode, so without this bar the toggle appears to do nothing.
 *
 * Sticky rather than fixed: it stays in view on scroll but takes its own row,
 * so it never sits on top of the masthead it is there to explain.
 */
export async function AdminPreviewBar() {
  const { previewing } = await getStorefrontView();
  if (!previewing) return null;

  return (
    <aside
      role="status"
      className="sticky top-0 z-50 flex items-center justify-center gap-4 bg-brand-yellow px-4 py-2 font-body text-[10px] font-bold tracking-[0.25em] text-ink"
    >
      <span>{previewCopy}</span>
      <Link href={adminRoutes.dashboard} className="underline">
        {backToAdminCopy}
      </Link>
    </aside>
  );
}
