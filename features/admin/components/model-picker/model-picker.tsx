import { SEATS } from "../../lib/model-sheet";

type ModelPickerProps = {
  tiles: string[];
  selected: string | undefined;
  onSelect: (seat: string) => void;
};

export function ModelPicker({ tiles, selected, onSelect }: ModelPickerProps) {
  return (
    <div className="grid w-full max-w-sm grid-cols-4 gap-1">
      {SEATS.map((seat, index) => (
        <button
          key={seat}
          type="button"
          aria-pressed={selected === seat}
          onClick={() => onSelect(seat)}
          className={`relative outline-4 -outline-offset-4 ${
            selected === seat ? "outline-brand-yellow outline-solid" : ""
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a local blob URL */}
          <img src={tiles[index]} alt="" className="w-full" />
          <span className="absolute bottom-0 left-0 bg-brand-red px-1 font-display text-sm text-cream">
            {seat}
          </span>
        </button>
      ))}
    </div>
  );
}
