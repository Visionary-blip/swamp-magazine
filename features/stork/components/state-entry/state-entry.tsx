"use client";

import { useState, useTransition } from "react";

import { setStateBuyers } from "@/actions/stork-state-buyers";

import { US_STATES } from "../../lib/us-states";

const FIELD =
  "h-10 rounded-full border border-brand-red/70 bg-transparent px-4 font-body text-base text-cream placeholder:text-cream/40 focus-visible:border-brand-yellow focus-visible:outline-none";

function findState(text: string) {
  const wanted = text.trim().toLowerCase();
  return US_STATES.find(
    (state) =>
      state.name.toLowerCase() === wanted ||
      state.code.toLowerCase() === wanted,
  );
}

/**
 * Search a state, say how many people, save. The number replaces what was typed
 * in for that state before (not what its orders show), and 0 removes it.
 */
export function StateEntry({ added }: { added: Record<string, number> }) {
  const [search, setSearch] = useState("");
  const [people, setPeople] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function save(event: React.FormEvent) {
    event.preventDefault();
    const state = findState(search);
    if (!state) return setMessage("PICK A STATE FROM THE LIST.");
    if (!/^\d+$/.test(people)) return setMessage("ENTER HOW MANY PEOPLE.");

    start(async () => {
      const result = await setStateBuyers(state.code, Number(people));
      if (result.status === "error") {
        return setMessage("THAT DIDN'T SAVE. TRY AGAIN.");
      }
      setSearch("");
      setPeople("");
      setMessage(`SAVED ${state.name.toUpperCase()}.`);
    });
  }

  const found = findState(search);

  return (
    <form onSubmit={save} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="search"
          list="us-states"
          aria-label="State"
          placeholder="Search a state"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setMessage(null);
          }}
          className={`${FIELD} min-w-0 flex-1`}
        />
        <datalist id="us-states">
          {US_STATES.map((state) => (
            <option key={state.code} value={state.name} />
          ))}
        </datalist>
        <input
          type="text"
          inputMode="numeric"
          aria-label="People"
          placeholder="#"
          value={people}
          onChange={(event) => {
            setPeople(event.target.value);
            setMessage(null);
          }}
          className={`${FIELD} w-20 text-center`}
        />
        <button
          type="submit"
          disabled={pending}
          className="h-10 rounded-full border border-brand-red/70 px-4 font-display text-sm leading-none tracking-[0.1em] hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none disabled:opacity-50"
        >
          SAVE
        </button>
      </div>
      <p
        role="status"
        className="font-body text-xs tracking-widest text-cream/60"
      >
        {message ??
          (found && added[found.code]
            ? `${added[found.code]} ADDED BY YOU. SAVE 0 TO REMOVE.`
            : "")}
      </p>
    </form>
  );
}
