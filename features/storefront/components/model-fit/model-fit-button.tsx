"use client";

import { useEffect, useRef, useState } from "react";

import { glideToAnchor } from "../../lib/glide-to-anchor";
import type { ModelFit } from "../../lib/model-fit";
import type { SizeChart } from "../../lib/product-specs";

// A small bar reading SPECS under the model credits (desktop only). It opens one
// panel saying how tall each model is and what size they are wearing, then what
// the piece is made of and how it was printed, in the same thin-red-ring language
// as the music and cart controls.
export function ModelFitButton({
  models,
  specs,
  chart,
  note,
  noteHref,
  className,
}: {
  models: ModelFit[];
  /** What it is made of and how it was printed, under the models. */
  specs?: string[];
  /** The garment's measurements, as a small table under the specs. */
  chart?: SizeChart | null;
  /** A closing line under the models (the page's pointer to its photographs). */
  note?: string;
  /** Makes the note a link that glides to this in-page anchor. */
  noteHref?: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // A press anywhere else, or Escape, closes it (same as the other menus).
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={root} className={`relative ${className ?? ""}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Model height and size, and product specs"
        className="flex h-8 w-full items-center justify-center rounded-full border font-display text-sm leading-none tracking-[0.1em] border-brand-red/70 bg-ink/80 text-brand-red transition-colors duration-200 hover:text-brand-yellow hover:border-brand-yellow focus-visible:text-brand-yellow focus-visible:border-brand-yellow focus-visible:outline-none"
      >
        SPECS
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Model height and size, and product specs"
          className="absolute top-full right-0 z-10 mt-1 w-max max-w-64 flex flex-col gap-2 rounded-2xl border border-brand-red/70 bg-ink/95 p-3 text-right font-display text-xs leading-snug tracking-[0.1em] text-brand-red uppercase"
        >
          {models.map((model) => (
            <p key={model.name ?? model.height}>
              {model.name ?? "THIS MODEL"} IS {model.height} TALL AND IS WEARING
              SIZE {model.size}
            </p>
          ))}
          {specs && specs.length > 0 ? (
            <ul className="flex flex-col gap-1 border-t border-brand-red/30 pt-2">
              {specs.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : null}
          {chart ? (
            <table className="border-t border-brand-red/30 pt-2 text-right">
              <caption className="pt-2 pb-1 text-right text-brand-red/70">
                SIZE CHART, IN INCHES
              </caption>
              <thead>
                <tr>
                  <th aria-hidden="true" />
                  {chart.sizes.map((size) => (
                    <th key={size} scope="col" className="pl-2 font-normal">
                      {size}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="pr-1 text-left font-normal">
                      {row.label}
                    </th>
                    {row.values.map((value, index) => (
                      <td key={chart.sizes[index]} className="pl-2">
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {note && noteHref ? (
            <a
              href={noteHref}
              onClick={(event) => {
                glideToAnchor(event, noteHref);
                setOpen(false);
              }}
              className="text-brand-red/70 transition-colors duration-200 hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
            >
              {note}
            </a>
          ) : note ? (
            <p className="text-brand-red/70">{note}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
