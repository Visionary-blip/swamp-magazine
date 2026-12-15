"use client";

import { useState, useTransition } from "react";

import { joinWaitlist } from "@/actions/join-waitlist";

import { orderCopy } from "../../lib/order-copy";

// Shown once a waitlist garment's spots are gone. It sits inside the order form,
// so it is not a <form> of its own, and Enter must not submit the order.
export function WaitlistSignup({ slug }: { slug: string }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [errorLine, setErrorLine] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function join() {
    setErrorLine(null);
    startTransition(async () => {
      const result = await joinWaitlist(slug, email);
      if (result.status === "success") {
        setDone(true);
        return;
      }
      setErrorLine(
        result.reason === "invalid-email"
          ? orderCopy.pulseBadEmail
          : orderCopy.pulseFailed,
      );
    });
  }

  if (done) {
    return (
      <p role="status" className="brat text-center text-brand-yellow">
        {orderCopy.waitlistDone}
      </p>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-2 px-5">
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          join();
        }}
        placeholder={orderCopy.email}
        aria-label={orderCopy.email}
        autoComplete="email"
        className="w-full border-b-2 border-brand-red bg-ink/55 py-1.5 text-center font-body text-base text-cream outline-none placeholder:text-cream/60 focus:border-brand-yellow"
      />
      <button
        type="button"
        onClick={join}
        disabled={isPending}
        className="brat cursor-pointer text-brand-red transition-colors duration-200 hover:text-brand-yellow focus-visible:underline focus-visible:underline-offset-8 disabled:opacity-40"
      >
        {isPending ? orderCopy.submitPending : orderCopy.waitlistJoin}
      </button>
      {errorLine ? (
        <p
          role="alert"
          className="font-body text-xs font-bold tracking-widest text-cream"
        >
          {errorLine}
        </p>
      ) : (
        <p className="font-body text-[10px] tracking-[0.2em] text-cream/70">
          {orderCopy.waitlistDisclosure}
        </p>
      )}
    </div>
  );
}
