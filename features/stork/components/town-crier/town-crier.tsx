"use client";

import { useRef, useState, useTransition } from "react";

import { cryToTown } from "@/actions/stork-town-crier";

const buttonClasses =
  "rounded-full border px-6 py-3 font-display text-lg leading-none tracking-[0.1em] transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40";

const fieldClasses =
  "w-full border border-brand-red/70 bg-transparent font-body text-base text-cream placeholder:text-cream/40 focus-visible:border-brand-yellow focus-visible:outline-none disabled:opacity-50";

// INVENTED copy, for the founder's review.
export function TownCrier({ people }: { people: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // One id per message, kept across retries so a retry can't mail anyone twice.
  const sendId = useRef<string | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const crowd = `${people} ${people === 1 ? "PERSON" : "PEOPLE"}`;

  function send() {
    start(async () => {
      sendId.current ??= crypto.randomUUID();
      const result = await cryToTown(sendId.current, subject, message);
      dialog.current?.close();
      if (result.status === "error") {
        return setNote(
          "THAT DIDN'T ALL SEND. PRESS SEND TO TRY AGAIN WITH THE SAME WORDS.",
        );
      }
      sendId.current = null;
      setSubject("");
      setMessage("");
      setNote(`SENT TO ${result.recipients}.`);
    });
  }

  // Changed words are a new email, with a new id.
  function edit(set: (value: string) => void, value: string) {
    set(value);
    setNote(null);
    sendId.current = null;
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        aria-label="Subject line"
        placeholder="SUBJECT LINE"
        maxLength={200}
        value={subject}
        disabled={pending}
        onChange={(event) => edit(setSubject, event.target.value)}
        className={`${fieldClasses} rounded-full px-4 py-2`}
      />
      <textarea
        aria-label="Email to everyone"
        placeholder="HEAR YE, HEAR YE..."
        rows={6}
        maxLength={5000}
        value={message}
        disabled={pending}
        onChange={(event) => edit(setMessage, event.target.value)}
        className={`${fieldClasses} rounded-2xl p-4`}
      />
      <div className="flex flex-wrap items-center justify-end gap-3">
        <p role="status" className="font-body text-xs tracking-widest">
          {note}
        </p>
        <button
          type="button"
          disabled={!subject.trim() || !message.trim() || people === 0}
          onClick={() => dialog.current?.showModal()}
          className={`${buttonClasses} border-brand-red/70`}
        >
          SEND
        </button>
      </div>

      {/* Sent mail can't be called back, so it is asked once. */}
      <dialog
        ref={dialog}
        aria-label="Send to everyone"
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-brand-red bg-ink p-6 text-brand-red backdrop:bg-black/70"
      >
        <div className="flex flex-col gap-4 text-center">
          <p className="font-display text-2xl leading-tight tracking-[0.03em]">
            SEND THIS TO {crowd}?
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              disabled={pending}
              onClick={() => dialog.current?.close()}
              className={`${buttonClasses} flex-1 border-brand-red/70`}
            >
              NOT YET
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={send}
              className={`${buttonClasses} flex-1 border-brand-red bg-brand-red text-cream`}
            >
              {pending ? "SENDING..." : "SEND"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
