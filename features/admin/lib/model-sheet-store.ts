// The sheet is photos of real people, so it is kept on the device that prints
// rather than in public/, where anyone with the URL could load it.
const STORE = "files";
const KEY = "model-sheet";

function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("swamp-labels", 1);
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

export function saveModelSheet(file: Blob) {
  return run("readwrite", (store) => store.put(file, KEY));
}

export function loadModelSheet() {
  return run<Blob | undefined>("readonly", (store) => store.get(KEY));
}
