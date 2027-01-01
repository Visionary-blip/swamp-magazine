"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { unlockTools } from "@/actions/unlock-tools";
import { storkPath } from "@/features/admin/lib/admin-routes";

const ERROR_COPY = {
  "wrong-password": "WRONG PASSWORD.",
  "invalid-input": "ENTER THE PASSWORD.",
} as const;

const PORTAL =
  "flex min-h-44 w-full items-center justify-center rounded-3xl border-2 border-brand-red/70 px-6 text-center font-display text-4xl leading-none tracking-[0.05em] transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none";

// The founder's door to Stork and the Town Crier: the password shows the ways
// in, on every visit, and opens both on this browser. INVENTED copy, for the founder's review.
export function ToolsScreen() {
  const [password, setPassword] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    start(async () => {
      const result = await unlockTools(password);
      if (result.status === "error") return setError(ERROR_COPY[result.reason]);
      setOpen(true);
    });
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-ink px-4 py-16 text-brand-red">
      <h1 className="font-display text-[clamp(3rem,16vw,6rem)] leading-[0.95] tracking-[0.03em]">
        TOOLS
      </h1>
      {open ? (
        <div className="flex w-full max-w-sm flex-col gap-4">
          <Link href={storkPath} className={PORTAL}>
            STORK
          </Link>
          <Link href="/stork/pulse" className={PORTAL}>
            TOWN CRIER
          </Link>
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="flex w-full max-w-xs flex-col items-center gap-2"
        >
          <input
            type="password"
            aria-label="Password"
            placeholder="Password"
            autoComplete="off"
            disabled={pending}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError(null);
            }}
            className="h-11 w-full rounded-full border-2 border-brand-red/70 bg-transparent px-4 font-body text-base text-cream placeholder:text-cream/40 focus-visible:border-brand-yellow focus-visible:outline-none disabled:opacity-50"
          />
          <p
            role="alert"
            className="h-4 font-display text-sm leading-none tracking-[0.1em]"
          >
            {error}
          </p>
        </form>
      )}
    </main>
  );
}
