import Image from "next/image";

import { storefrontCopy } from "../../lib/storefront-copy";
import { PasswordGate } from "./password-gate";

// What the whole site is while it is closed (locked, or its order window is up):
// the door, and the founder's line under it. Nothing else on the screen. The
// ground is a slightly brown paper with brown grain and the odd red speck; the
// line is set in the title face, as the site's titles are.
export function LockedScreen() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-speckled-cream px-6 py-10">
      <Image
        src="/brand/locked-door.webp"
        alt="A locked door, with eyes watching through its mail slot"
        width={1296}
        height={2000}
        priority
        className="h-auto max-h-[60dvh] w-auto max-w-full"
      />
      <p className="max-w-md text-center font-display text-2xl leading-tight tracking-[0.05em] text-ink uppercase">
        {storefrontCopy.lockedNotice}
      </p>
      <PasswordGate />
    </main>
  );
}
