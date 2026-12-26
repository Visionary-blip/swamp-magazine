"use client";

import { cn } from "@/lib/utils";

import { useBought, useMarked } from "../../lib/use-marked";

/** Two straight strokes with square ends; the ✓ character is drawn like a brush. */
function Check() {
  return (
    <svg
      role="img"
      aria-label="acquired"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="ml-1.5 inline-block size-4 align-[-0.15em]"
    >
      <polyline points="2,8.5 6,12.5 14,3.5" />
    </svg>
  );
}

function Flame() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="size-3.5"
    >
      <path d="M8 1.5C9 4.5 13 6 13 10a5 4.5 0 0 1-10 0c0-2 1-3.5 2.5-4.5C5.5 7 6.5 8 7.5 8 8.5 6 7 4 8 1.5Z" />
    </svg>
  );
}

function Envelope() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="size-3.5"
    >
      <rect x="1.5" y="3" width="13" height="10" />
      <polyline points="1.5,3.5 8,9 14.5,3.5" />
    </svg>
  );
}

/**
 * The order is packaged. One mark for the whole parcel, so the envelope on every
 * line of an order lights together.
 */
function PackagedButton({ orderId, blue }: { orderId: string; blue: boolean }) {
  const [packaged, toggle] = useMarked(`${orderId}:packaged`);

  return (
    <StepButton
      pressed={packaged}
      onClick={toggle}
      blue={blue}
      label="PACKAGED"
    >
      <Envelope />
    </StepButton>
  );
}

function StepButton({
  pressed,
  onClick,
  blue,
  label,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  blue: boolean;
  /** The name of a button that shows only an icon. */
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "flex items-center justify-center rounded-full border px-3 py-1.5 font-display text-xs leading-none tracking-[0.1em] transition-colors duration-200 focus-visible:border-brand-yellow focus-visible:outline-none",
        pressed
          ? blue
            ? "border-brand-blue bg-brand-blue text-ink"
            : "border-brand-green bg-brand-green text-ink"
          : "border-brand-red/35 text-brand-red/50 group-data-[done]/log:border-brand-green/35 group-data-[done]/log:text-brand-green/50",
      )}
    >
      {children}
    </button>
  );
}

/**
 * One line of an order. Tap it to mark it, green or blue, tap again to undo.
 * ACQUIRED beside it says the piece is in hand: the line keeps its color and
 * gets a check, until either one is tapped again. PRINTED is its own mark, and
 * so is the flame: the piece has been heat set. A line of an order being shipped
 * also gets the envelope.
 */
export function OrderItem({
  id,
  tone = "green",
  parcelId,
  children,
}: {
  id: string;
  /** The order's id when it is being shipped; absent for a pickup. */
  parcelId?: string;
  tone?: "green" | "blue";
  children: React.ReactNode;
}) {
  const [tapped, toggle] = useMarked(id);
  const [bought, toggleAcquired] = useBought(id);
  const [printed, togglePrinted] = useMarked(`printed:${id}`);
  const [heatSet, toggleHeatSet] = useMarked(`heat:${id}`);
  const blue = tone === "blue";

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        aria-pressed={tapped || bought}
        onClick={toggle}
        className={cn(
          "text-left font-body text-base transition-colors duration-200 focus-visible:underline focus-visible:outline-none",
          tapped || bought
            ? blue
              ? "text-brand-blue"
              : "text-brand-green"
            : "text-cream group-data-[done]/log:text-brand-green",
        )}
      >
        {children}
        {bought ? <Check /> : null}
      </button>
      <div className="flex gap-2">
        <StepButton pressed={bought} onClick={toggleAcquired} blue={blue}>
          ACQUIRED
        </StepButton>
        <StepButton pressed={printed} onClick={togglePrinted} blue={blue}>
          PRINTED
        </StepButton>
        <StepButton
          pressed={heatSet}
          onClick={toggleHeatSet}
          blue={blue}
          label="HEAT SET"
        >
          <Flame />
        </StepButton>
        {parcelId ? <PackagedButton orderId={parcelId} blue={blue} /> : null}
      </div>
    </div>
  );
}
