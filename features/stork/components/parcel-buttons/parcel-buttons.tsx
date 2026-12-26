"use client";

import { useMarked } from "../../lib/use-marked";
import { StepButton } from "../step-button/step-button";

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

/** A rubber stamp: knob, neck, block, and the line it prints. */
function Stamp() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="size-3.5"
    >
      <path d="M6 9.5V7L5 5V1.5h6V5L10 7v2.5" />
      <rect x="2.5" y="9.5" width="11" height="2.5" />
      <line x1="2" y1="14.75" x2="14" y2="14.75" />
    </svg>
  );
}

/**
 * For an order being shipped, beside the buyer's name: the parcel is packaged,
 * and its shipping label is printed.
 */
export function ParcelButtons({ orderId }: { orderId: string }) {
  const [packaged, togglePackaged] = useMarked(`${orderId}:packaged`);
  const [labeled, toggleLabeled] = useMarked(`${orderId}:label`);

  return (
    <div className="flex gap-2">
      <StepButton pressed={packaged} onClick={togglePackaged} label="PACKAGED">
        <Envelope />
      </StepButton>
      <StepButton
        pressed={labeled}
        onClick={toggleLabeled}
        label="SHIPPING LABEL PRINTED"
      >
        <Stamp />
      </StepButton>
    </div>
  );
}
