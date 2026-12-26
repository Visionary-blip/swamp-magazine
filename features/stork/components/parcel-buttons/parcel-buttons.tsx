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

/** A postage stamp: scalloped perforations around a little landscape. */
function Stamp() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="-my-0.5 size-[1.125rem]"
    >
      <path d="M2 2h2.5a2 2 0 0 0 4 0h1.5a2 2 0 0 0 4 0h1.5a2 2 0 0 0 4 0H22v2.5a2 2 0 0 0 0 4v1.5a2 2 0 0 0 0 4v1.5a2 2 0 0 0 0 4V22h-2.5a2 2 0 0 0-4 0H14a2 2 0 0 0-4 0H8.5a2 2 0 0 0-4 0H2v-2.5a2 2 0 0 0 0-4V14a2 2 0 0 0 0-4V8.5a2 2 0 0 0 0-4Z" />
      <polyline points="7,16 10.5,11 13,14 14.5,12.5 17,16 7,16" />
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
