import type { SourceDocument } from '../types';

const DB_NAME = 'study-forge-pdfs-v1';
const STORE_NAME = 'uploaded_pdfs';

export interface StoredPdfRecord {
  doc: Omit<SourceDocument, 'url'>;
  blob: Blob;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'doc.id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveUploadedPdf(doc: SourceDocument, blob: Blob): Promise<void> {
  try {
    const db = await openDb();
    const { url: _unused, ...serializableDoc } = doc;
    void _unused;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ doc: serializableDoc, blob });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Gracefully skip if IndexedDB is unavailable in private mode
  }
}

export async function loadUploadedPdfs(): Promise<SourceDocument[]> {
  try {
    const db = await openDb();
    const records = await new Promise<StoredPdfRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredPdfRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return records.map((rec) => ({
      ...rec.doc,
      url: URL.createObjectURL(rec.blob),
      isUserUploaded: true,
    }));
  } catch {
    return [];
  }
}

export async function deleteUploadedPdf(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}
