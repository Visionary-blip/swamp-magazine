"use client";

import { useRef, useState, useTransition } from "react";

import { bootSubscriber } from "@/actions/stork-boot-subscriber";

const choiceClasses =
  "flex-1 rounded-full border px-4 py-3 font-display text-lg leading-none tracking-[0.1em] transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none disabled:opacity-40";

function Boot() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M7 3h7v9l5 2.5c1.5.7 2 1.7 2 3V19H7Z" />
      <path d="M7 19v2h3v-2M18 19v2h3v-2M7 7h3M7 10h3" />
    </svg>
  );
}

// INVENTED copy, for the founder's review.
export function BootButton({ id, email }: { id: string; email: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();

  function open() {
    setFailed(false);
    dialog.current?.showModal();
  }

  function boot() {
    start(async () => {
      const result = await bootSubscriber(id);
      if (result.status === "error") return setFailed(true);
      dialog.current?.close();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Boot ${email}`}
        title="BOOT"
        className="shrink-0 rounded-full border border-brand-red/70 p-2 transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
      >
        <Boot />
      </button>

      {/* A native modal: it holds focus and closes on Escape. */}
      <dialog
        ref={dialog}
        aria-label="Boot this person"
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-brand-red bg-ink p-6 text-brand-red backdrop:bg-black/70"
      >
        <div className="flex flex-col gap-4 text-center">
          <p className="font-display text-2xl leading-tight tracking-[0.03em]">
            ARE YOU SURE YOU WANT TO BOOT THEM?
          </p>
          <p className="font-body text-sm break-all text-cream">{email}</p>
          {failed ? (
            <p role="alert" className="font-body text-xs tracking-widest">
              THAT DIDN&apos;T WORK. TRY AGAIN.
            </p>
          ) : null}
          <div className="flex gap-3">
            {/* First, so it has focus when the pop-up opens: Enter keeps them. */}
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              disabled={pending}
              className={`${choiceClasses} border-brand-red/70`}
            >
              KEEP THEM
            </button>
            <button
              type="button"
              onClick={boot}
              disabled={pending}
              className={`${choiceClasses} border-brand-red bg-brand-red text-cream`}
            >
              {pending ? "BOOTING..." : "BOOT"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
