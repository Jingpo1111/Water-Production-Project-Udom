// Meter photos live in IndexedDB (too big for localStorage). Key = `${day}:${meterId}`.
const DB = 'aquaflow-photos';
const STORE = 'photos';

const open = () => new Promise((resolve, reject) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});

async function run(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); resolve(req?.result); };
    t.onerror = () => { db.close(); reject(t.error); };
  });
}

export const photoKey = (day, id) => `${day}:${id}`;
export const savePhoto = (key, dataUrl) => run('readwrite', (s) => s.put(dataUrl, key));
export const getPhoto = (key) => run('readonly', (s) => s.get(key));
export const deletePhoto = (key) => run('readwrite', (s) => s.delete(key));
export const clearPhotos = () => run('readwrite', (s) => s.clear());
export const listPhotoKeys = async () => {
  try { return new Set(await run('readonly', (s) => s.getAllKeys())); } catch { return new Set(); }
};

/** Shrink a camera photo so it stays small (max 900px, JPEG). Returns a data URL. */
export async function compressImage(file, max = 900, quality = 0.72) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close?.();
  return canvas.toDataURL('image/jpeg', quality);
}
