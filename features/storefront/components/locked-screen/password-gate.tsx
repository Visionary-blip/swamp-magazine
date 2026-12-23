"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { unlockSite } from "@/actions/unlock-site";

const ERROR_COPY = {
  "wrong-password": "WRONG PASSWORD.",
  "invalid-input": "ENTER THE PASSWORD.",
} as const;

// INVENTED copy (the placeholder, button and error), for the founder's review.
export function PasswordGate() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    start(async () => {
      const result = await unlockSite(password);
      if (result.status === "error") return setError(ERROR_COPY[result.reason]);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={submit}
      className="flex w-full max-w-xs flex-col items-center gap-2"
    >
      <div className="flex w-full gap-2">
        <input
          type="password"
          aria-label="Password"
          placeholder="Password"
          autoComplete="off"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError(null);
          }}
          className="h-11 min-w-0 flex-1 rounded-full border border-ink/60 bg-transparent px-4 font-body text-base text-ink placeholder:text-ink/40 focus-visible:border-brand-red focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-full border border-ink/60 px-5 font-display text-base leading-none tracking-[0.1em] text-ink transition-colors duration-200 hover:border-brand-red hover:text-brand-red focus-visible:border-brand-red focus-visible:text-brand-red focus-visible:outline-none disabled:opacity-50"
        >
          ENTER
        </button>
      </div>
      <p
        role="alert"
        className="h-4 font-display text-sm leading-none tracking-[0.1em] text-brand-red"
      >
        {error}
      </p>
    </form>
  );
}
