/** Penyimpanan lokal sementara untuk mode pengembangan sebelum migrasi penuh Firestore. */
export function loadLocalCollection(key, fallback = []) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    console.warn(`Gagal membaca ${key}:`, error);
    return fallback;
  }
}

export function saveLocalCollection(key, value) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (error) { console.warn(`Gagal menyimpan ${key}:`, error); return false; }
}
