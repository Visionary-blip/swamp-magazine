"use client";

import { useState } from "react";

type DropZoneProps = {
  title: string;
  hint: string;
  onAdd: (files: File[]) => void;
  accept?: string;
};

export function DropZone({
  title,
  hint,
  onAdd,
  accept = "image/*",
}: DropZoneProps) {
  const [over, setOver] = useState(false);

  return (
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
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-current p-4 text-center focus-within:outline-2 ${
        over ? "bg-brand-red text-cream" : ""
      }`}
    >
      <span className="font-display text-xl leading-none">{title}</span>
      <span className="font-body text-[10px] tracking-widest">{hint}</span>
      <input
        type="file"
        accept={accept}
        multiple
        className="sr-only"
        onChange={(event) => {
          onAdd([...(event.target.files ?? [])]);
          // Lets the same file be picked again after it is removed.
          event.target.value = "";
        }}
      />
    </label>
  );
}
