import spotifyGraphic from "../../assets/spotify-open.webp";

export type SheetSize = "letter" | "4x6";

type LabelSheetProps = {
  size: SheetSize;
  sheet: { image: string | null; label: string | null };
  to: string;
  from: string;
};

// Outlines rather than borders: a border would eat into the 4 x 6 cell and
// print the carrier's barcode smaller than it was made.
const boxClasses =
  "relative overflow-hidden rounded-[0.12in] outline-2 -outline-offset-2 outline-black";

// Letter: the right column's top box is the shape of one model tile.
const sheetClasses: Record<SheetSize, string> = {
  letter:
    "h-[10.99in] w-[8.5in] content-start grid-cols-[4in_1fr] grid-rows-[4.3in_1.62in] p-[0.2in]",
  "4x6": "h-[5.99in] w-[4in] grid-rows-[2.3in_1fr_1.37in] p-[0.12in]",
};

export function LabelSheet({ size, sheet, to, from }: LabelSheetProps) {
  const letter = size === "letter";

  return (
    <div
      className={`grid gap-[0.08in] bg-white text-black ${sheetClasses[size]}`}
    >
      <div
        className={`${boxClasses} ${letter ? "col-start-2 row-start-1" : ""}`}
      >
        {sheet.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local blob URL, nothing for the optimizer to fetch
          <img src={sheet.image} alt="" className="size-full object-contain" />
        ) : (
          <p className="flex size-full items-center justify-center font-display text-2xl">
            YOUR IMAGE
          </p>
        )}
      </div>

      <div
        className={`${boxClasses} ${letter ? "col-start-1 row-span-2 row-start-1" : ""}`}
      >
        {sheet.label ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local blob URL
          <img
            src={sheet.label}
            alt="Shipping label"
            className="size-full object-contain"
          />
        ) : (
          <div className="flex size-full flex-col justify-between p-[0.14in]">
            <p className="font-body text-[9px] leading-tight whitespace-pre-line uppercase">
              {from}
            </p>
            <div className="border-t-2 border-black pt-[0.08in]">
              <p className="font-display text-sm leading-none">SHIP TO</p>
              <p className="mt-1 font-body text-lg leading-tight font-bold break-words whitespace-pre-line uppercase">
                {to}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* The founder's graphic brings its own frame. */}
      <div
        className={`flex min-h-0 items-center justify-center ${letter ? "col-start-2 row-start-2" : ""}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- must be in the page as is when the print dialog opens */}
        <img
          src={spotifyGraphic.src}
          alt="Only open after playing song: Spotify code"
          className="max-h-full w-full object-contain"
        />
      </div>
    </div>
  );
}
