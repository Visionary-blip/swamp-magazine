import { dials } from "@/config/dials";

import spotifyGraphic from "../../assets/spotify-open.webp";

export type SheetSize = "letter" | "4x6";

type LabelSheetProps = {
  size: SheetSize;
  sheet: { image: string | null; label: string | null };
  to: string;
  from: string;
};

// The paper keeps its size and margins; only the sheet drawn on it is scaled.
const paperClasses: Record<SheetSize, string> = {
  letter: "h-[10.99in] w-[8.5in] p-[0.2in]",
  "4x6": "h-[5.99in] w-[4in] p-[0.12in]",
};

// Letter: the label beside the photo stack, both 6in tall.
const sheetClasses: Record<SheetSize, string> = {
  letter: "h-[6in] w-[8.1in] grid-cols-[4in_1fr] grid-rows-[6in]",
  "4x6": "h-[5.75in] w-[3.76in] grid-rows-[1fr_2.2in]",
};

// The graphic's own stroke is 16 of its 2000 pixels, so these are that share of
// each layout's column. Padding, not a border, which would round to whole
// pixels. `join` pulls a box over its neighbour by one stroke, so the two share
// a single line.
const strokes: Record<
  SheetSize,
  { label: string; photo: string; stack: string; join: string }
> = {
  letter: {
    label: "p-[0.033in]",
    photo: "px-[0.033in] pt-[0.033in]",
    stack: "col-start-2 row-start-1 -ml-[0.033in]",
    join: "col-start-1 row-start-1",
  },
  "4x6": {
    label: "p-[0.03in]",
    photo: "px-[0.03in] pt-[0.03in]",
    stack: "",
    join: "-mt-[0.03in]",
  },
};

export function LabelSheet({ size, sheet, to, from }: LabelSheetProps) {
  const stroke = strokes[size];

  return (
    <div className={`bg-white ${paperClasses[size]}`}>
      <div
        className={`grid ${sheetClasses[size]}`}
        style={{ zoom: dials.labelSheetScale }}
      >
        {/* Photo and song graphic stacked flush: the graphic's top stroke is the
            photo's bottom one. */}
        <div className={`flex min-h-0 flex-col ${stroke.stack}`}>
          <div
            className={`flex min-h-0 flex-1 bg-brand-label-red ${stroke.photo}`}
          >
            <div className="min-h-0 flex-1 overflow-hidden bg-white">
              {sheet.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- a local blob URL, nothing for the optimizer to fetch
                <img
                  src={sheet.image}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <p className="flex size-full items-center justify-center font-label text-2xl font-bold text-brand-label-red">
                  YOUR IMAGE
                </p>
              )}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- must be in the page as is when the print dialog opens */}
          <img
            src={spotifyGraphic.src}
            alt="Only open after playing song: Spotify code"
            className="block h-auto w-full shrink-0"
          />
        </div>

        <div
          className={`flex min-h-0 bg-brand-label-red ${stroke.label} ${stroke.join}`}
        >
          <div className="min-h-0 flex-1 overflow-hidden bg-white">
            {sheet.label ? (
              // eslint-disable-next-line @next/next/no-img-element -- a local blob URL
              <img
                src={sheet.label}
                alt="Shipping label"
                className="size-full object-contain"
              />
            ) : (
              <div className="flex size-full flex-col justify-between p-[0.14in] font-label font-bold tracking-tight text-brand-label-red uppercase">
                <p className="text-xs leading-none whitespace-pre-line">{from}</p>
                <div className="border-t-[0.033in] border-brand-label-red pt-[0.08in]">
                  <p className="text-base leading-none">SHIP TO</p>
                  <p className="mt-1 text-[1.6rem] leading-[1.05] break-words whitespace-pre-line">
                    {to}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
