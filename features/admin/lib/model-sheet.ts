// The model sheet is a 4 x 4 grid: rows 1-4 down, columns A-D across.
const ROWS = 4;
const COLUMNS = ["A", "B", "C", "D"] as const;

/** Seat names in reading order, so "1A" is the top left tile. */
export const SEATS = Array.from({ length: ROWS }, (_, row) =>
  COLUMNS.map((column) => `${row + 1}${column}`),
).flat();

/**
 * The first block of rows that are not blank. The founder's sheet carries the
 * grid at the top of a much taller white canvas, which must not be sliced.
 */
export function findGrid(blankRows: boolean[]) {
  const top = Math.max(blankRows.indexOf(false), 0);
  const end = blankRows.indexOf(true, top);
  return { top, height: (end === -1 ? blankRows.length : end) - top };
}

/** Cuts the sheet into 16 object URLs, in SEATS order. */
export async function sliceModelSheet(file: Blob): Promise<string[]> {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("no canvas");
  // A transparent canvas reads as black, so lay it on white before looking for
  // the blank space under the grid.
  context.fillStyle = "white";
  context.fillRect(0, 0, image.width, image.height);
  context.drawImage(image, 0, 0);

  const blankRows = Array.from({ length: image.height }, (_, y) => {
    const { data } = context.getImageData(0, y, image.width, 1);
    // Every fourth byte is alpha; a row is blank when the rest are near white.
    return data.every((value, index) => index % 4 === 3 || value > 245);
  });
  const grid = findGrid(blankRows);
  const width = Math.floor(image.width / COLUMNS.length);
  const height = Math.floor(grid.height / ROWS);

  return Promise.all(
    SEATS.map((_, index) => {
      const tile = document.createElement("canvas");
      tile.width = width;
      tile.height = height;
      tile
        .getContext("2d")
        ?.drawImage(
          image,
          (index % COLUMNS.length) * width,
          grid.top + Math.floor(index / COLUMNS.length) * height,
          width,
          height,
          0,
          0,
          width,
          height,
        );
      return new Promise<string>((resolve, reject) =>
        tile.toBlob((blob) =>
          blob ? resolve(URL.createObjectURL(blob)) : reject(new Error("crop")),
        ),
      );
    }),
  );
}
