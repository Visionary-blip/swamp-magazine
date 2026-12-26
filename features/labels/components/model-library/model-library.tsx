import { MODEL_NAMES } from "../../lib/product-models";

export type LibraryPhoto = { id: string; model: string; url: string };

type ModelLibraryProps = {
  photos: LibraryPhoto[];
  onName: (id: string, model: string) => void;
  onRemove: (id: string) => void;
};

/** Every saved photo and whose it is. */
export function ModelLibrary({ photos, onName, onRemove }: ModelLibraryProps) {
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {photos.map((photo) => (
        <li key={photo.id} className="relative flex flex-col gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local blob URL */}
          <img
            src={photo.url}
            alt={photo.model || "Unnamed model"}
            className="aspect-square w-full border-2 border-current object-cover"
          />
          <select
            value={photo.model}
            onChange={(event) => onName(photo.id, event.target.value)}
            aria-label="Model in this photo"
            className="border-2 border-current bg-ink p-1 font-body text-xs"
          >
            <option value="">WHO IS THIS?</option>
            {MODEL_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onRemove(photo.id)}
            aria-label={`Remove ${photo.model || "unnamed photo"}`}
            className="absolute -top-2 -right-2 size-6 bg-brand-red font-body text-sm leading-none text-cream"
          >
            &times;
          </button>
        </li>
      ))}
    </ul>
  );
}
