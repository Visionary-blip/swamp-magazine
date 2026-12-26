"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { toSheets } from "../../lib/label";
import { SEATS, sliceModelSheet } from "../../lib/model-sheet";
import { loadModelSheet, saveModelSheet } from "../../lib/model-sheet-store";
import { DropZone, type DroppedFile } from "../drop-zone/drop-zone";
import { LabelSheet, type SheetSize } from "../label-sheet/label-sheet";
import { ModelPicker } from "../model-picker/model-picker";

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

function useDroppedFiles(onRejected: (rejected: boolean) => void) {
  const [files, setFiles] = useState<DroppedFile[]>([]);

  function add(incoming: File[]) {
    const images = incoming.filter((file) => file.type.startsWith("image/"));
    onRejected(images.length < incoming.length);
    setFiles((current) => [
      ...current,
      ...images.map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    ]);
  }

  function remove(id: string) {
    const gone = files.find((file) => file.id === id);
    if (gone) URL.revokeObjectURL(gone.url);
    setFiles((current) => current.filter((file) => file.id !== id));
  }

  return { files, add, remove };
}

function useModelTiles() {
  const [tiles, setTiles] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadModelSheet()
      .then((file) => (file ? sliceModelSheet(file) : null))
      .then((saved) => setTiles((current) => current ?? saved))
      .catch(() => setFailed(true));
  }, []);

  async function choose(file: File | undefined) {
    if (!file) return;
    setFailed(false);
    try {
      setTiles(await sliceModelSheet(file));
      await saveModelSheet(file);
    } catch {
      setFailed(true);
    }
  }

  return { tiles, failed, choose };
}

type LabelMakerProps = { initialTo: string; bought?: string };

export function LabelMaker({ initialTo, bought }: LabelMakerProps) {
  const [to, setTo] = useState(initialTo);
  const [size, setSize] = useState<SheetSize>("letter");
  const [rejected, setRejected] = useState(false);
  const models = useModelTiles();
  // Keyed by the label's file, so removing one label cannot move another
  // customer's model onto it.
  const [seats, setSeats] = useState<Record<string, string>>({});
  const images = useDroppedFiles(setRejected);
  const labels = useDroppedFiles(setRejected);
  const from = useSyncExternalStore(subscribe, readFrom, () => "");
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

  const sheets = toSheets(
    images.files.map((file) => file.url),
    labels.files.map((file) => file.url),
  );
  const keys = sheets.map((_, index) => labels.files[index]?.id ?? "typed");
  const pages = sheets.map((sheet, index) => {
    const tile = models.tiles?.[SEATS.indexOf(seats[keys[index]] ?? "")];
    return (
      <LabelSheet
        key={keys[index]}
        size={size}
        sheet={{ ...sheet, image: tile ?? sheet.image }}
        to={to}
        from={from}
      />
    );
  });

  return (
    <div className="flex flex-col gap-6">
      <style>{printCss(size)}</style>

      <label
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void models.choose(event.dataTransfer.files[0]);
        }}
        className="flex cursor-pointer flex-col items-center gap-2 border-2 border-dashed border-current p-4 text-center focus-within:outline-2"
      >
        <span className="font-display text-2xl leading-none">
          {models.tiles ? "REPLACE MODEL SHEET" : "DROP MODEL SHEET"}
        </span>
        <span className="font-body text-[10px] tracking-widest">
          THE 4 &times; 4 GRID. DROP IT ONCE, THIS BROWSER REMEMBERS IT
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => void models.choose(event.target.files?.[0])}
        />
      </label>

      {models.failed ? (
        <p role="alert" className="font-body text-xs tracking-widest underline">
          THE MODEL SHEET DID NOT LOAD OR SAVE. DROP IT AGAIN.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <DropZone
          title="DROP IMAGES"
          hint="OR TAP TO CHOOSE"
          files={images.files}
          onAdd={images.add}
          onRemove={images.remove}
        />
        <DropZone
          title="DROP SHIPPING LABELS"
          hint="PNG OR JPG, ONE PAGE EACH"
          files={labels.files}
          onAdd={labels.add}
          onRemove={labels.remove}
        />
      </div>

      {rejected ? (
        <p role="alert" className="font-body text-xs tracking-widest underline">
          ONLY IMAGE FILES WORK HERE. FOR A PDF LABEL, SCREENSHOT IT AND DROP
          THE SCREENSHOT.
        </p>
      ) : null}

      {labels.files.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 font-display text-lg">
            OR TYPE SHIP TO
            <textarea
              rows={4}
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className={fieldClasses}
            />
          </label>
          <label className="flex flex-col gap-1 font-display text-lg">
            FROM
            <textarea
              rows={4}
              value={from}
              onChange={(event) => writeFrom(event.target.value)}
              className={fieldClasses}
            />
          </label>
        </div>
      ) : null}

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
          onClick={() => window.print()}
          className="border-2 border-current bg-brand-red px-4 py-2 font-display text-base text-cream"
        >
          SAVE PDF / PRINT {sheets.length}{" "}
          {sheets.length === 1 ? "PAGE" : "PAGES"}
        </button>
      </div>

      {bought ? (
        <p className="font-body text-sm">
          <span className="font-display">THEY BOUGHT:</span> {bought}
        </p>
      ) : null}

      <div className="flex flex-col gap-6">
        {pages.map((page, index) => (
          <section key={keys[index]} className="flex flex-col gap-2">
            {models.tiles ? (
              <>
                <h2 className="font-display text-lg">
                  PAGE {index + 1} MODEL: {seats[keys[index]] ?? "PICK ONE"}
                </h2>
                <ModelPicker
                  tiles={models.tiles}
                  selected={seats[keys[index]]}
                  onSelect={(seat) =>
                    setSeats((current) => ({ ...current, [keys[index]]: seat }))
                  }
                />
              </>
            ) : null}
            <div className="overflow-x-auto">{page}</div>
          </section>
        ))}
      </div>

      {mounted
        ? createPortal(
            <div data-print-root className="hidden print:block">
              {pages}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
