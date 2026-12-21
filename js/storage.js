/* ============================================================
   storage.js — ma'lumotlarni qurilmada saqlash
   ------------------------------------------------------------
   Hech narsa serverga yuborilmaydi. Barcha ishoralar brauzerning
   IndexedDB xotirasida turadi. Sozlamalar localStorage da.

   Jadvallar:
     profiles  { id, name, createdAt }
     gestures  { id, profileId, phraseId, text, kind, handCount,
                 samples[], seqs[], category, createdAt }
   ============================================================ */

const DB_NAME = 'ishora-db';
const DB_VERSION = 1;

let _db = null;

function openDB() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB mavjud emas'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('profiles')) {
        db.createObjectStore('profiles', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('gestures')) {
        const st = db.createObjectStore('gestures', { keyPath: 'id' });
        st.createIndex('byProfile', 'profileId', { unique: false });
      }
    };
    req.onsuccess = () => {
      _db = req.result;
      resolve(_db);
    };
    req.onerror = () => reject(req.error);
  });
}

function tx(store, mode) {
  return openDB().then((db) => db.transaction(store, mode).objectStore(store));
}

function wrap(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/* ---------------- profillar ---------------- */

export async function listProfiles() {
  const st = await tx('profiles', 'readonly');
  const all = await wrap(st.getAll());
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function addProfile(name) {
  const p = {
    id: 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: name || 'Foydalanuvchi',
    createdAt: Date.now(),
  };
  const st = await tx('profiles', 'readwrite');
  await wrap(st.put(p));
  return p;
}

export async function renameProfile(id, name) {
  const st = await tx('profiles', 'readwrite');
  const p = await wrap(st.get(id));
  if (!p) return null;
  p.name = name;
  await wrap(st.put(p));
  return p;
}

export async function removeProfile(id) {
  const gs = await listGestures(id);
  for (const g of gs) await removeGesture(g.id);
  const st = await tx('profiles', 'readwrite');
  await wrap(st.delete(id));
}

/** Kamida bitta profil bo'lishini ta'minlaydi */
export async function ensureProfile() {
  let list = await listProfiles();
  if (list.length === 0) {
    const p = await addProfile('Asosiy');
    list = [p];
  }
  let active = getSetting('activeProfileId', null);
  if (!active || !list.some((p) => p.id === active)) {
    active = list[0].id;
    setSetting('activeProfileId', active);
  }
  return { profiles: list, activeId: active };
}

/* ---------------- ishoralar ---------------- */

export async function listGestures(profileId) {
  const st = await tx('gestures', 'readonly');
  const idx = st.index('byProfile');
  return wrap(idx.getAll(IDBKeyRange.only(profileId)));
}

export async function saveGesture(g) {
  const rec = {
    ...g,
    id: g.id || 'g_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    createdAt: g.createdAt || Date.now(),
    updatedAt: Date.now(),
  };
  const st = await tx('gestures', 'readwrite');
  await wrap(st.put(rec));
  return rec;
}

export async function removeGesture(id) {
  const st = await tx('gestures', 'readwrite');
  await wrap(st.delete(id));
}

export async function clearAll() {
  const db = await openDB();
  await new Promise((resolve, reject) => {
    const t = db.transaction(['gestures', 'profiles'], 'readwrite');
    t.objectStore('gestures').clear();
    t.objectStore('profiles').clear();
    t.oncomplete = resolve;
    t.onerror = () => reject(t.error);
  });
  try {
    localStorage.removeItem('ishora.settings');
  } catch (e) {
    /* e'tiborsiz */
  }
}

/* ---------------- zaxira nusxa ---------------- */

export async function exportAll() {
  const profiles = await listProfiles();
  const gestures = [];
  for (const p of profiles) {
    const gs = await listGestures(p.id);
    gestures.push(...gs);
  }
  return {
    format: 'ishora-matn-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    profiles,
    gestures,
    settings: readSettings(),
  };
}

export async function importAll(data, { merge = true } = {}) {
  if (!data || data.format !== 'ishora-matn-backup') {
    throw new Error('Notogri fayl formati');
  }
  if (!merge) await clearAll();

  const db = await openDB();
  await new Promise((resolve, reject) => {
    const t = db.transaction(['gestures', 'profiles'], 'readwrite');
    const ps = t.objectStore('profiles');
    const gs = t.objectStore('gestures');
    (data.profiles || []).forEach((p) => ps.put(p));
    (data.gestures || []).forEach((g) => gs.put(g));
    t.oncomplete = resolve;
    t.onerror = () => reject(t.error);
  });
  return (data.gestures || []).length;
}

/** Taxminiy band qilingan joy (bayt) */
export async function usedBytes() {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      return est.usage || 0;
    }
  } catch (e) {
    /* e'tiborsiz */
  }
  return 0;
}

/* ---------------- sozlamalar (localStorage) ---------------- */

const DEFAULTS = {
  activeProfileId: null,
  threshold: 0.45,
  seqThreshold: 0.55,
  confirmFrames: 7,
  cooldownMs: 1200,
  mirrorView: true,
  mirrorSingle: true,
  modelQuality: 'full', // 'lite' | 'full'
  script: 'new', // 'new' | 'old'
  autoSpeak: true,
  speakOnDetect: true,
  voiceURI: '',
  rate: 1,
  fontSize: 1,
  contrast: false,
  bigButtons: false,
  reduceMotion: false,
  effects: 'on', // 'on' | 'off' — vizual effektlar
  useBuiltin: true,
  autoCamera: false, // ruxsat berilgan bo'lsa kamerani o'zi yoqadi // bazaviy (o'rgatilmagan) ishoralar
  autoSpaceMs: 2500,
};

let _settings = null;

export function readSettings() {
  if (_settings) return _settings;
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem('ishora.settings') || '{}');
  } catch (e) {
    saved = {};
  }
  _settings = { ...DEFAULTS, ...saved };
  return _settings;
}

export function getSetting(key, fallback) {
  const s = readSettings();
  return key in s ? s[key] : fallback;
}

export function setSetting(key, value) {
  const s = readSettings();
  s[key] = value;
  try {
    localStorage.setItem('ishora.settings', JSON.stringify(s));
  } catch (e) {
    /* xotira to'la bo'lishi mumkin — ishlashga xalal bermaydi */
  }
  return value;
}

export function resetSettings() {
  _settings = { ...DEFAULTS };
  try {
    localStorage.setItem('ishora.settings', JSON.stringify(_settings));
  } catch (e) {
    /* e'tiborsiz */
  }
}
