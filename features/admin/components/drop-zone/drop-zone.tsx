"use client";

import { useState } from "react";

export type DroppedFile = { id: string; name: string; url: string };

type DropZoneProps = {
  title: string;
  hint: string;
  files: DroppedFile[];
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
};

export function DropZone({
  title,
  hint,
  files,
  onAdd,
  onRemove,
}: DropZoneProps) {
  const [over, setOver] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          onAdd([...event.dataTransfer.files]);
        }}
        className={`flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-current p-4 text-center focus-within:outline-2 ${
          over ? "bg-brand-red text-cream" : ""
        }`}
      >
        <span className="font-display text-2xl leading-none">{title}</span>
        <span className="font-body text-[10px] tracking-widest">{hint}</span>
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(event) => {
            onAdd([...(event.target.files ?? [])]);
            // Lets the same file be picked again after it is removed.
            event.target.value = "";
          }}
        />
      </label>

      {files.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {files.map((file) => (
            <li key={file.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local blob URL */}
              <img
                src={file.url}
                alt={file.name}
                className="size-20 border-2 border-current object-cover"
              />
              <button
                type="button"
                onClick={() => onRemove(file.id)}
                aria-label={`Remove ${file.name}`}
                className="absolute -top-2 -right-2 size-6 bg-brand-red font-body text-sm leading-none text-cream"
              >
                &times;
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
