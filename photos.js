// Fotky položek: zmenšení a uložení v telefonu (IndexedDB).
const Photos = (() => {
  const DB = 'nakup-photos', STORE = 'photos';
  const MAX = 900;       // max. delší strana uložené fotky v px
  const QUALITY = 0.75;  // kvalita JPEG
  let dbp = null;
  const cache = new Map(); // id -> dataURL

  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(STORE, mode);
      const out = fn(t.objectStore(STORE));
      t.oncomplete = () => res(out && 'result' in out ? out.result : undefined);
      t.onerror = () => rej(t.error);
    });
  }

  // Načte všechny fotky do paměti a smaže ty, které nepatří žádné položce.
  async function init(validIds) {
    try {
      const d = await db();
      await new Promise((res, rej) => {
        const t = d.transaction(STORE, 'readwrite');
        const st = t.objectStore(STORE);
        st.openCursor().onsuccess = (e) => {
          const c = e.target.result;
          if (!c) return;
          if (validIds.has(c.key)) cache.set(c.key, c.value);
          else c.delete();
          c.continue();
        };
        t.oncomplete = res;
        t.onerror = () => rej(t.error);
      });
    } catch (e) { console.warn('Fotky nejsou dostupné', e); }
  }

  const get = (id) => cache.get(id) || null;
  const has = (id) => cache.has(id);

  async function set(id, dataUrl) {
    cache.set(id, dataUrl);
    await tx('readwrite', (st) => st.put(dataUrl, id));
  }
  async function remove(id) {
    cache.delete(id);
    await tx('readwrite', (st) => st.delete(id));
  }

  // Zmenší vyfocený obrázek a vrátí ho jako dataURL (JPEG).
  async function fromFile(file) {
    let src;
    try {
      src = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      src = await new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = URL.createObjectURL(file);
      });
    }
    const w = src.width, h = src.height;
    const scale = Math.min(1, MAX / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    if (src.close) src.close();
    return c.toDataURL('image/jpeg', QUALITY);
  }

  return { init, get, has, set, remove, fromFile };
})();
