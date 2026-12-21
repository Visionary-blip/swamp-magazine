"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

// How many blocks run across the square the garment sits in.
const BLOCKS = 20;

/**
 * A picture pixelated into a coarse mosaic, drawn at a few blocks wide and
 * scaled up without smoothing. Used in place of a cutout the shop is not
 * offering right now, so the garment can be made out but not seen properly.
 */
export function MosaicImage({
  src,
  label,
  className,
}: {
  src: string;
  label: string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current?.getContext("2d");
    if (!target) return;
    const picture = new Image();
    picture.onload = () => {
      // Fitted inside the square the way object-contain does for the cutout.
      const scale = Math.min(
        BLOCKS / picture.naturalWidth,
        BLOCKS / picture.naturalHeight,
      );
      const width = picture.naturalWidth * scale;
      const height = picture.naturalHeight * scale;
      target.clearRect(0, 0, BLOCKS, BLOCKS);
      target.imageSmoothingQuality = "high";
      target.drawImage(
        picture,
        (BLOCKS - width) / 2,
        (BLOCKS - height) / 2,
        width,
        height,
      );
    };
    picture.src = src;
  }, [src]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      width={BLOCKS}
      height={BLOCKS}
      className={cn("size-full [image-rendering:pixelated]", className)}
    />
  );
}
