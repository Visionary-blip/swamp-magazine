// The photos are of real people, so they are kept in the browser that prints
// rather than in public/, which the live site serves to anyone.
export type ModelPhoto = { id: string; model: string; file: Blob };

const STORE = "files";
const KEY = "photos";
// Carrier labels by order id, so one can never move onto another parcel.
const LABELS_KEY = "labels";

function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("swamp-label-photos", 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const transaction = open.result.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));
      transaction.oncomplete = () => {
        open.result.close();
        resolve(request.result);
      };
      transaction.onerror = () => reject(transaction.error);
    };
  });
}

export function savePhotos(photos: ModelPhoto[]) {
  return run("readwrite", (store) => store.put(photos, KEY));
}

export function loadPhotos() {
  return run<ModelPhoto[] | undefined>("readonly", (store) => store.get(KEY));
}

export function saveLabels(labels: Record<string, Blob>) {
  return run("readwrite", (store) => store.put(labels, LABELS_KEY));
}

export function loadLabels() {
  return run<Record<string, Blob> | undefined>("readonly", (store) =>
    store.get(LABELS_KEY),
  );
}
