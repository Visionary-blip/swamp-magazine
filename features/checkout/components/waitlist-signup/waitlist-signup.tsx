"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";

import { joinWaitlist } from "@/actions/join-waitlist";
import { cn } from "@/lib/utils";

import { formatUsd, orderCopy } from "../../lib/order-copy";

const buttonClass =
  "cursor-pointer whitespace-nowrap px-1 py-2 text-brand-red transition-colors duration-200 hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

type WaitlistSignupProps = {
  slug: string;
  name: string;
  priceCents: number;
  sizes: string[];
};

// Shown once a waitlist garment's spots are gone: a button that opens a pop-up,
// drawn like the Botched one, for the email and size.
export function WaitlistSignup(props: WaitlistSignupProps) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p role="status" className="brat text-center text-brand-yellow">
        {orderCopy.waitlistDone}
      </p>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "brat",
          buttonClass,
          // Faded like a sold-out size, because the spots are gone; it still
          // opens the pop-up.
          "text-brand-red/40 hover:text-brand-yellow",
          "max-md:w-full max-md:border-y max-md:border-brand-red/40 max-md:bg-ink/55 max-md:py-4",
        )}
      >
        {orderCopy.waitlistJoin}
      </button>
      {open ? (
        <WaitlistDialog
          {...props}
          onCancel={() => setOpen(false)}
          onDone={() => {
            setOpen(false);
            setDone(true);
          }}
        />
      ) : null}
    </>
  );
}

// Portalled to the body because it is opened from inside the order form. React
// still bubbles events up to that form, so there is no <form> here and no
// submit button: nothing in the pop-up can submit the order.
function WaitlistDialog({
  slug,
  name,
  priceCents,
  sizes,
  onCancel,
  onDone,
}: WaitlistSignupProps & { onCancel: () => void; onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [size, setSize] = useState<string | null>(null);
  const [errorLine, setErrorLine] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  function join() {
    if (!size) {
      setErrorLine(orderCopy.pickSize);
      return;
    }
    setErrorLine(null);
    startTransition(async () => {
      const result = await joinWaitlist(slug, email, size);
      if (result.status === "success") {
        onDone();
        return;
      }
      setErrorLine(
        result.reason === "invalid-email"
          ? orderCopy.pulseBadEmail
          : orderCopy.pulseFailed,
      );
    });
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/80 px-5"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${name} waitlist`}
        onClick={(event) => event.stopPropagation()}
        className="brat flex w-full max-w-xl flex-col items-center gap-8 rounded-3xl border border-brand-red/70 bg-ink/95 p-9 text-center text-brand-red"
      >
        <p className="font-display text-lg leading-snug tracking-[0.1em] uppercase">
          {name} {orderCopy.waitlist} · {formatUsd(priceCents)}
        </p>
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
          autoFocus
          className="w-full border-b-2 border-brand-red bg-transparent py-2 text-center font-body text-base tracking-wide text-cream outline-none placeholder:text-cream/60 focus:border-brand-yellow"
        />
        <div
          role="group"
          aria-label={orderCopy.size}
          className="flex flex-wrap justify-center gap-x-6"
        >
          {sizes.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={size === option}
              onClick={() => setSize(option)}
              className={cn(
                "cursor-pointer px-1 py-2 font-display text-2xl leading-none transition-colors duration-200 hover:text-brand-yellow focus-visible:underline focus-visible:outline-none",
                size === option ? "text-brand-yellow" : "text-brand-red",
              )}
            >
              {option}
            </button>
          ))}
        </div>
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
        <div className="flex gap-10">
          <button type="button" onClick={onCancel} className={buttonClass}>
            CANCEL
          </button>
          <button
            type="button"
            onClick={join}
            disabled={isPending}
            className={buttonClass}
          >
            {isPending ? orderCopy.submitPending : orderCopy.waitlistJoin}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
