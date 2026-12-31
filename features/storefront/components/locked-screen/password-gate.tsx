"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { unlockSite } from "@/actions/unlock-site";

const ERROR_COPY = {
  "wrong-password": "WRONG PASSWORD.",
  "invalid-input": "ENTER THE PASSWORD.",
} as const;

// INVENTED copy (the placeholder and the error), for the founder's review. Enter
// in the box submits; there is no button.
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
    <form onSubmit={submit} className="flex w-full flex-col items-center gap-1">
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
        className="h-11 w-full rounded-full border-2 border-ink/60 bg-transparent px-4 text-center font-display text-lg tracking-[0.1em] text-ink placeholder:text-ink/40 placeholder:uppercase focus-visible:border-brand-red focus-visible:outline-none disabled:opacity-50"
      />
      <p
        role="alert"
        className="h-4 font-display text-sm leading-none tracking-[0.1em] text-brand-red"
      >
        {error}
      </p>
    </form>
  );
}
