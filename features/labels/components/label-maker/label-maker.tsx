"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal, flushSync } from "react-dom";

import { loadPhotos, savePhotos, type ModelPhoto } from "../../lib/photo-store";
import type { LabelOrder } from "../../lib/label-order";
import { modelFromFileName, pickModel } from "../../lib/product-models";
import { DropZone } from "../drop-zone/drop-zone";
import { LabelSheet, type SheetSize } from "../label-sheet/label-sheet";
import { ModelLibrary } from "../model-library/model-library";
import { useCarrierLabels } from "./use-carrier-labels";

const FROM_KEY = "swamp-label-from";

// The return address is typed once and kept on the device that prints, so it
// never has to live in the repo.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readFrom() {
  return localStorage.getItem(FROM_KEY) ?? "SWAMP MAGAZINE";
}

function writeFrom(value: string) {
  localStorage.setItem(FROM_KEY, value);
  listeners.forEach((listener) => listener());
}

const noSubscription = () => () => {};

// Models chosen by hand, by order id. Kept in the browser like the photos, so a
// customer's name never has to be written into the code.
const PICKS_KEY = "swamp-label-models";

function readPicks() {
  return localStorage.getItem(PICKS_KEY) ?? "{}";
}

function writePick(picks: Record<string, string>, id: string, model: string) {
  localStorage.setItem(PICKS_KEY, JSON.stringify({ ...picks, [id]: model }));
  listeners.forEach((listener) => listener());
}

// Only the print copy reaches paper, whatever chrome the page around it has.
function printCss(size: SheetSize) {
  return `
@media print {
  @page { size: ${size === "letter" ? "8.5in 11in" : "4in 6in"}; margin: 0; }
  html, body { background: white !important; margin: 0; min-height: 0 !important; height: auto !important; }
  body > :not([data-print-root]) { display: none !important; }
  [data-print-root] > * { break-after: page; }
  [data-print-root] > :last-child { break-after: auto; }
  * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
}
`;
}

const fieldClasses =
  "w-full border-2 border-current bg-transparent p-3 font-body text-sm";

const SIZES = [
  { value: "letter", label: "LETTER" },
  { value: "4x6", label: "4 × 6" },
] as const;

type SavedPhoto = ModelPhoto & { url: string };

function useModelPhotos() {
  const [photos, setPhotos] = useState<SavedPhoto[]>([]);
  const [failed, setFailed] = useState(false);
  // Nothing is written back until the saved set has been read, or an early drop
  // would overwrite it.
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadPhotos()
      .then((saved = []) => {
        const restored = saved.map((photo) => ({
          ...photo,
          url: URL.createObjectURL(photo.file),
        }));
        // Keeps anything dropped while this was still reading.
        setPhotos((current) => [
          ...restored,
          ...current.filter(
            (photo) => !restored.some((entry) => entry.id === photo.id),
          ),
        ]);
        setLoaded(true);
      })
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    savePhotos(
      photos.map(({ id, model, file }) => ({ id, model, file })),
    ).catch(() => setFailed(true));
  }, [loaded, photos]);

  function add(incoming: File[]) {
    setPhotos((current) => [
      ...current,
      ...incoming
        .filter((file) => file.type.startsWith("image/"))
        .map((file) => ({
          id: crypto.randomUUID(),
          model: modelFromFileName(file.name),
          file,
          url: URL.createObjectURL(file),
        })),
    ]);
  }

  function name(id: string, model: string) {
    setPhotos((current) =>
      current.map((photo) => (photo.id === id ? { ...photo, model } : photo)),
    );
  }

  function remove(id: string) {
    setPhotos((current) => current.filter((photo) => photo.id !== id));
  }

  return { photos, loaded, failed, add, name, remove };
}

export function LabelMaker({ orders }: { orders: LabelOrder[] }) {
  const [size, setSize] = useState<SheetSize>("letter");
  const models = useModelPhotos();
  // Keyed by order id, so nothing can move onto another customer's parcel.
  const [skipped, setSkipped] = useState<string[]>([]);
  // The one order being saved on its own; null prints every ticked one.
  const [solo, setSolo] = useState<string | null>(null);
  const [rerolls, setRerolls] = useState<Record<string, number>>({});
  const carrier = useCarrierLabels();
  const from = useSyncExternalStore(subscribe, readFrom, () => "");
  const stored = useSyncExternalStore(subscribe, readPicks, () => "{}");
  const picks = JSON.parse(stored) as Record<string, string>;
  // The print copy lives on <body>, which only exists in the browser.
  const mounted = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  // A file dropped beside a zone would otherwise open in the tab and throw
  // away everything already added.
  useEffect(() => {
    const block = (event: DragEvent) => event.preventDefault();
    window.addEventListener("dragover", block);
    window.addEventListener("drop", block);
    return () => {
      window.removeEventListener("dragover", block);
      window.removeEventListener("drop", block);
    };
  }, []);

  const named = models.photos.map((photo) => photo.model).filter(Boolean);

  const rows = orders.map((order) => {
    const chosen = picks[order.id];
    const model = named.includes(chosen)
      ? chosen
      : pickModel(order.slugs, named, `${order.id}:${rerolls[order.id] ?? 0}`);
    const photo = models.photos.find((entry) => entry.model === model);
    return {
      order,
      model,
      printing: !skipped.includes(order.id),
      page: (
        <LabelSheet
          key={order.id}
          size={size}
          sheet={{
            image: photo?.url ?? null,
            label: carrier.urls[order.id] ?? null,
          }}
          to={order.address}
          from={from}
        />
      ),
    };
  });
  const printing = rows.filter((row) => row.printing);
  const pages = printing.map((row) => row.page);
  const paper = printing
    .filter((row) => !solo || row.order.id === solo)
    .map((row) => row.page);

  function printOne(id: string, name: string) {
    const title = document.title;
    // The paper copy has to be cut to this order before the dialog reads it.
    flushSync(() => setSolo(id));
    // The browser offers the page title as the PDF's file name.
    document.title = `${name.toUpperCase()} LABEL`;
    window.addEventListener(
      "afterprint",
      () => {
        document.title = title;
        setSolo(null);
      },
      { once: true },
    );
    window.print();
  }

  return (
    <div className="flex flex-col gap-6">
      <style>{printCss(size)}</style>

      <DropZone
        title="DROP MODEL PHOTOS"
        hint="ONCE. THIS BROWSER REMEMBERS THEM"
        onAdd={models.add}
      />

      {models.failed ? (
        <p role="alert" className="font-body text-xs tracking-widest underline">
          THE MODEL PHOTOS DID NOT LOAD OR SAVE. RELOAD THE PAGE.
        </p>
      ) : null}

      {carrier.problem ? (
        <p role="alert" className="font-body text-xs tracking-widest underline">
          {carrier.problem}
        </p>
      ) : null}

      {models.photos.length > 0 ? (
        <ModelLibrary
          photos={models.photos}
          onName={models.name}
          onRemove={models.remove}
        />
      ) : null}

      <label className="flex max-w-md flex-col gap-1 font-display text-lg">
        FROM
        <textarea
          rows={3}
          value={from}
          onChange={(event) => writeFrom(event.target.value)}
          className={fieldClasses}
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        {SIZES.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={size === option.value}
            onClick={() => setSize(option.value)}
            className={`border-2 border-current px-3 py-2 font-display text-base ${
              size === option.value ? "bg-brand-red text-cream" : ""
            }`}
          >
            {option.label}
          </button>
        ))}
        <button
          type="button"
          disabled={pages.length === 0}
          onClick={() => {
            flushSync(() => setSolo(null));
            window.print();
          }}
          className="border-2 border-current bg-brand-red px-4 py-2 font-display text-base text-cream disabled:opacity-40"
        >
          SAVE PDF / PRINT {pages.length}{" "}
          {pages.length === 1 ? "PAGE" : "PAGES"}
        </button>
        <button
          type="button"
          onClick={() =>
            setSkipped(
              skipped.length > 0 ? [] : orders.map((order) => order.id),
            )
          }
          className="border-2 border-current px-3 py-2 font-display text-base"
        >
          {skipped.length > 0 ? "SELECT ALL" : "SELECT NONE"}
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {rows.map(({ order, model, printing, page }) => (
          <section key={order.id} className="flex flex-col gap-2">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={printing}
                onChange={() =>
                  setSkipped((current) =>
                    printing
                      ? [...current, order.id]
                      : current.filter((id) => id !== order.id),
                  )
                }
                className="size-5 accent-brand-red"
              />
              <span className="flex flex-col gap-1">
                <span className="font-display text-xl leading-none">
                  {order.name.toUpperCase()}
                </span>
                <span className="font-body text-xs">
                  {order.summary} &middot; {order.stage}
                </span>
              </span>
            </label>
            {printing ? (
              <>
                <div className="flex flex-wrap items-center gap-3 font-display text-lg">
                  <label className="flex items-center gap-2">
                    MODEL
                    <select
                      value={model ?? ""}
                      onChange={(event) =>
                        writePick(picks, order.id, event.target.value)
                      }
                      className="border-2 border-current bg-ink p-1 text-sm"
                    >
                      {model ? null : <option value="">NO PHOTOS YET</option>}
                      {[...new Set(named)].sort().map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      // Back to chance: a hand-picked model would win otherwise.
                      writePick(picks, order.id, "");
                      setRerolls((current) => ({
                        ...current,
                        [order.id]: (current[order.id] ?? 0) + 1,
                      }));
                    }}
                    className="border-2 border-current px-2 py-1 text-sm"
                  >
                    PICK AGAIN
                  </button>
                  <DropZone
                    title={
                      carrier.urls[order.id]
                        ? "REPLACE LABEL"
                        : "DROP CARRIER LABEL"
                    }
                    hint="OPTIONAL, PDF, PNG OR JPG"
                    accept="image/*,application/pdf"
                    onAdd={(files) => carrier.add(order.id, files)}
                  />
                  {carrier.urls[order.id] ? (
                    <button
                      type="button"
                      onClick={() => carrier.remove(order.id)}
                      className="border-2 border-current px-2 py-1 text-sm"
                    >
                      REMOVE LABEL
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => printOne(order.id, order.name)}
                    className="border-2 border-current bg-brand-red px-2 py-1 text-sm text-cream"
                  >
                    SAVE PDF
                  </button>
                </div>
                <div className="overflow-x-auto">{page}</div>
              </>
            ) : null}
          </section>
        ))}
      </div>

      {mounted
        ? createPortal(
            <div data-print-root className="hidden print:block">
              {paper}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
