/* ═══════════════════════════════════════════════════════════════════
   Cloud sync for the hosted (claude.ai artifact) build.

   The app keeps working exactly as before on localStorage. When it runs
   as an artifact with the `db` capability, each progress key is mirrored
   to the signed-in person's private documents (data/users/<id>/…), so the
   Mac and the PC see the same progress. Newest write wins, per key.
   Anywhere else (localhost, the PWA) this file does nothing.
   ═══════════════════════════════════════════════════════════════════ */

export const SYNCED_KEYS = [
  'study-forge-geog104-v2', // archived Lab Exam 2 progress (kept separate)
  'study-forge-multicourse-v1', // active courses
  'study-forge-learn-v1', // spaced-retrieval memory
  'study-forge-guided-v1', // step-by-step learning paths (progress + saved session)
  'study-forge-session-v1', // unfinished study session
  'study-forge-study-prefs-v1',
  'study-forge-forge-ui-v1',
] as const;

const META_KEY = 'study-forge-sync-meta-v1'; // { [key]: last local change, ms }
const CHUNK = 180_000; // characters per document
const GRACE_MS = 4000; // writes in the first seconds are the app saving its defaults, not the learner's work

export type SyncStatus = 'off' | 'connecting' | 'synced' | 'saving' | 'offline';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Db = any;
type Any = any;

const listeners = new Set<(s: SyncStatus) => void>();
let status: SyncStatus = 'off';
const setStatus = (s: SyncStatus) => {
  status = s;
  listeners.forEach((l) => l(s));
};
export const onSyncStatus = (l: (s: SyncStatus) => void) => {
  listeners.add(l);
  l(status);
  return () => listeners.delete(l);
};

const docId = (key: string) => key.replace(/[^a-z0-9-]/gi, '_');

const rawGet = Storage.prototype.getItem;
const rawSet = Storage.prototype.setItem;
const rawRemove = Storage.prototype.removeItem;

function readMeta(): Record<string, number> {
  try {
    return JSON.parse(rawGet.call(localStorage, META_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}
function writeMeta(m: Record<string, number>) {
  try {
    rawSet.call(localStorage, META_KEY, JSON.stringify(m));
  } catch {
    /* storage full or blocked */
  }
}

let db: Db = null;
let col: Db = null;
let pulled = false;
const loadedAt = Date.now();
const dirty = new Set<string>();
let timer: number | undefined;
let pushing = false;

/** Called by the patched localStorage on every write to a synced key. */
function noteLocalWrite(key: string) {
  if (!pulled && Date.now() - loadedAt < GRACE_MS) return; // default state written at start-up
  const m = readMeta();
  m[key] = Date.now();
  writeMeta(m);
  dirty.add(key);
  schedulePush();
}

function schedulePush(delay = 1500) {
  if (!col || !pulled) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void push(), delay);
}

async function push() {
  if (!col || pushing || dirty.size === 0) return;
  pushing = true;
  setStatus('saving');
  const meta = readMeta();
  const batch = [...dirty];
  dirty.clear();
  try {
    for (const key of batch) {
      const value = rawGet.call(localStorage, key);
      const t = meta[key] ?? Date.now();
      const id = docId(key);
      if (value === null) {
        await col.doc(id).set({ t, n: 0, gone: true });
        continue;
      }
      const parts: string[] = [];
      for (let i = 0; i < value.length; i += CHUNK) parts.push(value.slice(i, i + CHUNK));
      if (parts.length === 0) parts.push('');
      // extra parts first, the head last, so a reader never sees a head without its parts
      for (let i = 1; i < parts.length; i++) await col.doc(`${id}__${i}`).set({ t, s: parts[i] });
      await col.doc(id).set({ t, n: parts.length, s: parts[0] });
    }
    setStatus('synced');
  } catch {
    setStatus('offline');
    batch.forEach((k) => dirty.add(k)); // try again shortly
    window.setTimeout(() => schedulePush(0), 15000);
  } finally {
    pushing = false;
    if (dirty.size) schedulePush(500);
  }
}

/** Fetch newer copies from the other device. Returns true if anything local changed. */
async function pull(): Promise<boolean> {
  if (!col) return false;
  const meta = readMeta();
  let changed = false;
  for (const key of SYNCED_KEYS) {
    const id = docId(key);
    const head = await col.doc(id).get();
    if (!head.exists) {
      // first time on any device: upload what this one has
      if (rawGet.call(localStorage, key) !== null) {
        if (!meta[key]) meta[key] = 1; // older than anything a person does later
        dirty.add(key);
      }
      continue;
    }
    const h = head.data();
    const localT = meta[key] ?? 0;
    if (h.t > localT && !dirty.has(key)) {
      if (h.gone) {
        rawRemove.call(localStorage, key);
      } else {
        let value = h.s ?? '';
        let ok = true;
        for (let i = 1; i < (h.n ?? 1); i++) {
          const part = await col.doc(`${id}__${i}`).get();
          const p = part.exists ? part.data() : null;
          if (!p || p.t !== h.t) {
            ok = false; // the other device is mid-save; take it next time
            break;
          }
          value += p.s;
        }
        if (!ok) continue;
        try {
          JSON.parse(value);
        } catch {
          continue; // never apply a broken copy
        }
        rawSet.call(localStorage, key, value);
      }
      meta[key] = h.t;
      changed = true;
    } else if (localT > h.t) {
      dirty.add(key); // this device has newer work the cloud never got
    }
  }
  writeMeta(meta);
  return changed;
}

async function getClaude(): Promise<any> {
  // window.claude may appear a moment after the page starts
  for (let i = 0; i < 40; i++) {
    const c = (window as any).claude;
    if (c && typeof c.use === 'function') return c;
    await new Promise((r) => setTimeout(r, 125));
  }
  return null;
}

/**
 * Start syncing. `remount` is called after newer progress from the other
 * device was written to localStorage, so the app re-reads it.
 */
export async function startCloudSync(remount: () => void) {
  // mirror writes to synced keys
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    rawSet.call(this, k, v);
    if (this === localStorage && (SYNCED_KEYS as readonly string[]).includes(k)) noteLocalWrite(k);
  };
  Storage.prototype.removeItem = function (this: Storage, k: string) {
    rawRemove.call(this, k);
    if (this === localStorage && (SYNCED_KEYS as readonly string[]).includes(k)) noteLocalWrite(k);
  };

  const claude = await getClaude();
  if (!claude) {
    pdfReady = true;
    emitPdf();
    return; // not running as an artifact
  }
  setStatus('connecting');
  try {
    const [d, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!d || !user) {
      setStatus('offline');
      pdfReady = true;
      emitPdf();
      return;
    }
    const id = await user.id();
    if (!id) {
      setStatus('offline');
      pdfReady = true;
      emitPdf();
      return;
    }
    db = d;
    col = db.collection(`data/users/${id}`);
    void loadPdfMap(claude);
    const changed = await pull();
    pulled = true;
    if (changed) remount();
    setStatus('synced');
    if (dirty.size) schedulePush(0);

    const refresh = async () => {
      if (document.visibilityState !== 'visible' || pushing || dirty.size) return;
      try {
        if (await pull()) remount();
        if (dirty.size) schedulePush(0);
        setStatus('synced');
      } catch {
        setStatus('offline');
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') void push();
      else void refresh();
    });
    window.addEventListener('focus', () => void refresh());
    window.addEventListener('pagehide', () => void push());
  } catch {
    pulled = true;
    pdfReady = true;
    emitPdf();
    setStatus('offline');
  }
}

/* ───────────── original course PDFs in the hosted copy ─────────────
   The hosted copy ships without the course PDFs. The owner adds them once
   (they are stored with the artifact, private to them) and every device
   can then open the original pages. Matched by file name. */

export const isHosted = () => !!document.querySelector('meta[name="studyforge-hosted"]');

const PDF_DOC = 'pdf_files';
const MAX_UPLOAD = 32 * 1024 * 1024;
let pdfMap: Record<string, string> = {};
let pdfReady = false;
let assetsApi: Any = null;
const pdfListeners = new Set<() => void>();
const emitPdf = () => pdfListeners.forEach((l) => l());
export const onPdfFiles = (l: () => void) => {
  pdfListeners.add(l);
  return () => pdfListeners.delete(l);
};
export const pdfFilesState = () => ({ ready: pdfReady, canUpload: !!assetsApi && !!col, count: Object.keys(pdfMap).length });

const pdfName = (s: string) => decodeURIComponent(s.split('/').pop() ?? s).trim().toLowerCase();

/** URL to load a course PDF from, or null when the hosted copy does not have it yet. */
export function resolvePdfUrl(src: { url: string; filename?: string }): string | null {
  if (!isHosted()) return src.url;
  const id = pdfMap[pdfName(src.url)] ?? (src.filename ? pdfMap[pdfName(src.filename)] : undefined);
  return id ? `/_blob/${id}` : null;
}

async function loadPdfMap(claude: Any) {
  try {
    assetsApi = await claude.use('assets');
  } catch {
    assetsApi = null;
  }
  try {
    if (col) {
      const snap = await col.doc(PDF_DOC).get();
      if (snap.exists) pdfMap = { ...(snap.data().map ?? {}) };
    }
  } catch {
    /* keep empty */
  }
  pdfReady = true;
  emitPdf();
}

/** Upload PDFs chosen by the owner. Returns names added and names skipped (too large / failed). */
export async function uploadPdfs(files: File[]): Promise<{ added: string[]; skipped: string[] }> {
  const added: string[] = [];
  const skipped: string[] = [];
  if (!assetsApi || !col) return { added, skipped: files.map((f) => f.name) };
  for (const f of files) {
    if (!/\.pdf$/i.test(f.name) || f.size > MAX_UPLOAD) {
      skipped.push(f.name);
      continue;
    }
    try {
      const res = await assetsApi.upload(f);
      pdfMap[pdfName(f.name)] = res.id;
      added.push(f.name);
      emitPdf();
    } catch {
      skipped.push(f.name);
    }
  }
  try {
    await col.doc(PDF_DOC).set({ map: pdfMap, t: Date.now() });
  } catch {
    /* map stays local until next upload */
  }
  return { added, skipped };
}
