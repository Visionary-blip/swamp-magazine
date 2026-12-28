"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { unlockTools } from "@/actions/unlock-tools";

const ERROR_COPY = {
  "wrong-password": "WRONG PASSWORD.",
  "invalid-input": "ENTER THE PASSWORD.",
} as const;

// INVENTED copy, for the founder's review.
export function StorkPassword() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    start(async () => {
      const result = await unlockTools(password);
      if (result.status === "error") return setError(ERROR_COPY[result.reason]);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={submit}
      className="flex w-full max-w-xs flex-col items-center gap-2"
    >
      <input
        type="password"
        aria-label="Password"
        placeholder="Password"
        autoComplete="current-password"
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
  );
}
