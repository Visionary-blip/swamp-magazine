import { useEffect, useState } from "react";

import { toLabelImage } from "../../lib/label-image";
import { loadLabels, saveLabels } from "../../lib/photo-store";

type SavedLabel = { file: Blob; url: string };

const STORAGE_PROBLEM =
  "THE SHIPPING LABELS DID NOT LOAD OR SAVE. RELOAD THE PAGE.";

/** Carrier labels by order id, kept in this browser until removed. */
export function useCarrierLabels() {
  const [labels, setLabels] = useState<Record<string, SavedLabel>>({});
  const [problem, setProblem] = useState<string | null>(null);
  // Nothing is written back until the saved set has been read, or an early drop
  // would overwrite it.
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadLabels()
      .then((saved = {}) => {
        const restored = Object.fromEntries(
          Object.entries(saved).map(([id, file]) => [
            id,
            { file, url: URL.createObjectURL(file) },
          ]),
        );
        // Keeps anything dropped while this was still reading.
        setLabels((current) => ({ ...restored, ...current }));
        setLoaded(true);
      })
      .catch(() => setProblem(STORAGE_PROBLEM));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveLabels(
      Object.fromEntries(
        Object.entries(labels).map(([id, label]) => [id, label.file]),
      ),
    ).catch(() => setProblem(STORAGE_PROBLEM));
  }, [loaded, labels]);

  async function add(id: string, files: File[]) {
    const file = files.find(
      (entry) =>
        entry.type.startsWith("image/") || entry.type === "application/pdf",
    );
    if (!file) return;
    try {
      const image = await toLabelImage(file);
      setLabels((current) => ({
        ...current,
        [id]: { file: image, url: URL.createObjectURL(image) },
      }));
      setProblem(null);
    } catch (error) {
      console.error("[LABEL_PDF]", error);
      setProblem("THAT PDF COULDN'T BE READ. TRY A PNG OR JPG OF IT.");
    }
  }

  function remove(id: string) {
    setLabels((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([key]) => key !== id),
      ),
    );
  }

  const urls: Record<string, string> = Object.fromEntries(
    Object.entries(labels).map(([id, label]) => [id, label.url]),
  );

  return { urls, problem, add, remove };
}
