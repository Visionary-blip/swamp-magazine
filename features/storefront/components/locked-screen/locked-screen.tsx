import Image from "next/image";
import Link from "next/link";

import { storefrontCopy } from "../../lib/storefront-copy";
import { PasswordGate } from "./password-gate";

// What the front of the site is while it is closed (locked, or its order window
// is up): the door, the founder's line, the password, and a way to look at the
// clothes without buying. The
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
        className="h-auto max-h-[30dvh] w-auto max-w-full"
      />
      <p className="max-w-md text-center font-display text-2xl leading-tight tracking-[0.05em] text-ink uppercase">
        {storefrontCopy.lockedNotice}
      </p>
      <PasswordGate />
      <div className="flex flex-col items-center gap-3">
        <Link
          href="/display"
          className="rounded-full border border-brand-red px-8 py-2 font-display text-lg tracking-[0.1em] text-brand-red uppercase transition-colors duration-200 hover:bg-brand-red hover:text-cream focus-visible:bg-brand-red focus-visible:text-cream focus-visible:outline-none"
        >
          {storefrontCopy.displayButton}
        </Link>
        <p className="max-w-xs text-center font-display text-sm tracking-[0.05em] text-ink uppercase">
          {storefrontCopy.displayNote}
        </p>
      </div>
    </main>
  );
}
