import { cn } from "@/lib/utils";

import { US_STATES } from "../../lib/us-states";

/** The continental states, filled in where someone has bought from. */
export function UsMap({ filled }: { filled: string[] }) {
  return (
    <svg
      viewBox="0 0 975 610"
      role="img"
      aria-label={`Map of the continental US, ${filled.length} states filled in`}
      className="h-auto w-full"
    >
      {US_STATES.map((state) => (
        <path
          key={state.code}
          d={state.d}
          strokeWidth="1.25"
          strokeLinejoin="round"
          className={cn(
            "stroke-brand-red",
            filled.includes(state.code) ? "fill-brand-red" : "fill-transparent",
          )}
        >
          <title>{state.name}</title>
        </path>
      ))}
    </svg>
  );
}
