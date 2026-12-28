// The sheet prints pictures, so a PDF label is drawn into one first. 300 dots
// to the inch is what carrier barcodes are made for; PDF sizes are in 72nds.
const SCALE = 300 / 72;

/** A carrier label as a printable picture: images pass through, PDFs give page one. */
export async function toLabelImage(file: File): Promise<Blob> {
  if (file.type !== "application/pdf") return file;

  // Loaded on demand, and the legacy build because it runs in older browsers.
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  try {
    const page = await (await task.promise).getPage(1);
    const viewport = page.getViewport({ scale: SCALE });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport }).promise;
    return await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("empty canvas"))),
        "image/png",
      );
    });
  } finally {
    await task.destroy();
  }
}
