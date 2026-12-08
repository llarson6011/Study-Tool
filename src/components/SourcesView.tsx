import React, { useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  AlertTriangle,
  CheckCircle2,
  CloudDownload,
  Download,
  FileText,
  RotateCcw,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { PrintedPageInfo, SourceDocument, StudyForgeState } from '../types';
import { MISSING_MATERIALS } from '../data/sources';
import { PdfSourceViewer } from './PdfSourceViewer';

interface PwaBridge {
  canDirectInstall: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  installTip: string | null;
  dismissInstallTip: () => void;
  triggerInstall: () => Promise<void>;
  offlineCacheStatus: 'idle' | 'caching' | 'ready';
  cachedCount: number;
  cacheUrlsForOffline: (urls: string[]) => Promise<void>;
}

interface SourcesViewProps {
  state: StudyForgeState;
  sources: SourceDocument[];
  pwa: PwaBridge;
  onViewerSourceChange: (sourceId: string, page?: number) => void;
  onViewerPageChange: (page: number) => void;
  onViewerRotate: () => void;
  onAddUploadedSource: (doc: SourceDocument, fileBlob?: Blob) => void;
  onRemoveUploadedSource: (id: string) => void;
  onResetProgress: () => void;
}

export const SourcesView: React.FC<SourcesViewProps> = ({
  state,
  sources,
  pwa,
  onViewerSourceChange,
  onViewerPageChange,
  onViewerRotate,
  onAddUploadedSource,
  onRemoveUploadedSource,
  onResetProgress,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus(`Reading and saving ${file.name} locally...`);
    try {
      const url = URL.createObjectURL(file);
      const buf = new Uint8Array(await file.arrayBuffer());
      const doc = await pdfjsLib.getDocument({ data: buf }).promise;
      const pages: PrintedPageInfo[] = [];
      const emptyPages: number[] = [];

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const tc = await page.getTextContent();
        const rawText = tc.items.map((it) => ('str' in it ? it.str : '')).join(' ').trim();
        const slideNums = new Set<number>();
        for (const it of tc.items) {
          if ('str' in it) {
            const m = it.str.trim().match(/^slide\s+(\d{1,3})$/i);
            if (m) slideNums.add(parseInt(m[1], 10));
          }
        }
        const isEmpty = rawText.replace(/\s+/g, '').length < 10;
        if (isEmpty) emptyPages.push(i);
        const sortedSlides = Array.from(slideNums).sort((a, b) => a - b);
        pages.push({
          pdfPage: i,
          printedLabel: sortedSlides.length >= 2 ? `Slides ${sortedSlides.join('–')}` : `Page ${i}`,
          slideNumbers: sortedSlides.length >= 2 ? sortedSlides : undefined,
          textLayerEmpty: isEmpty,
          readNote: isEmpty ? 'Blank text layer detected; inspect visually in viewer.' : undefined,
        });
      }

      const newDoc: SourceDocument = {
        id: `upload-${Date.now()}`,
        title: file.name,
        shortTitle: file.name.replace(/\.pdf$/i, '').slice(0, 28),
        filename: file.name,
        url,
        kind: 'Uploaded PDF',
        totalPages: doc.numPages,
        readPages: doc.numPages,
        readStatus: emptyPages.length > 0 ? 'partial-ocr' : 'read',
        summary: `Saved persistently to this device via IndexedDB (${doc.numPages} pages). Survives refreshes and offline study.`,
        unreadableReport:
          emptyPages.length > 0
            ? `PDF page(s) ${emptyPages.join(', ')} have no text layer and should be inspected visually.`
            : 'All pages have an extractable text layer.',
        pages,
        isUserUploaded: true,
      };
      onAddUploadedSource(newDoc, file);
      setUploadStatus(`Saved ${file.name} (${doc.numPages} pages) to local IndexedDB storage.`);
    } catch (err) {
      setUploadStatus(err instanceof Error ? `Could not read PDF: ${err.message}` : 'Could not read PDF.');
    }
    e.target.value = '';
  };

  const builtInUrls = sources.filter((s) => !s.isUserUploaded).map((s) => s.url);

  return (
    <div className="page-container wide">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
        <div>
          <p className="course-kicker" style={{ marginBottom: 4 }}>GEOG 104 · Source Grounding &amp; Offline App</p>
          <h1 className="page-title">Sources &amp; Page Audit</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input ref={fileInputRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handleFileUpload} />
          <button type="button" className="btn-primary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={15} />
            Add PDF source
          </button>
        </div>
      </div>

      {/* Offline PWA & Persistent Storage Bar */}
      <section className="card-compact" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              {pwa.isOnline ? <Wifi size={15} style={{ color: 'var(--ok)' }} /> : <WifiOff size={15} style={{ color: 'var(--warn)' }} />}
              <strong style={{ fontSize: 14.5 }}>
                Offline App &amp; Persistent Local Storage
              </strong>
              <span className={`label-tag ${pwa.isInstalled ? 'ok' : 'accent'}`}>
                {pwa.isInstalled ? 'Installed App' : 'PWA Ready'}
              </span>
            </div>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>
              Uploaded PDFs (like Graded Lab 9 once returned) save permanently in local IndexedDB. Cache all {builtInUrls.length} built-in PDFs so you can study offline anywhere.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn-secondary"
              disabled={pwa.offlineCacheStatus === 'caching'}
              onClick={() => void pwa.cacheUrlsForOffline(builtInUrls)}
            >
              <CloudDownload size={14} />
              {pwa.offlineCacheStatus === 'caching'
                ? `Caching (${pwa.cachedCount}/${builtInUrls.length})...`
                : pwa.offlineCacheStatus === 'ready'
                  ? `All ${builtInUrls.length} PDFs cached offline`
                  : `Cache ${builtInUrls.length} PDFs offline`}
            </button>

            {!pwa.isInstalled && (
              <button type="button" className="btn-secondary" onClick={() => void pwa.triggerInstall()}>
                <Download size={14} />
                Install to Dock / Home
              </button>
            )}
          </div>
        </div>

        {pwa.installTip && (
          <div className="notice" style={{ marginTop: 12, justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{pwa.installTip}</span>
            <button type="button" className="btn-ghost" onClick={pwa.dismissInstallTip}>Dismiss</button>
          </div>
        )}
      </section>

      {uploadStatus && (
        <div className="notice" style={{ marginBottom: 18 }}>
          <FileText size={15} />
          <span>{uploadStatus}</span>
        </div>
      )}

      <div className="sources-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          {sources.map((src) => {
            const isSelected = state.activeViewer.sourceId === src.id;
            return (
              <section
                key={src.id}
                className="card-compact"
                style={{
                  borderColor: isSelected ? 'var(--accent-border)' : 'var(--border)',
                  background: isSelected ? 'var(--accent-soft)' : 'var(--surface)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                      <strong style={{ fontSize: 14.5 }}>{src.title}</strong>
                      <span className={`label-tag ${src.kind === 'Practice Exam' || src.kind === 'Graded Lab' ? 'accent' : ''}`}>{src.kind}</span>
                    </div>
                    <div className="subtle mono" style={{ fontSize: 12 }}>
                      {src.filename} · {src.readPages}/{src.totalPages} pages read
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '6px 10px', minHeight: 32, fontSize: 12.5 }}
                      onClick={() => onViewerSourceChange(src.id, 1)}
                    >
                      Inspect
                    </button>
                    {src.isUserUploaded && (
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ padding: 6, color: 'var(--err)' }}
                        onClick={() => onRemoveUploadedSource(src.id)}
                        title="Remove uploaded PDF from local storage"
                        aria-label={`Remove ${src.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <p className="muted" style={{ fontSize: 13.5, margin: '8px 0' }}>{src.summary}</p>

                {src.unreadableReport && (
                  <div
                    className={src.readStatus === 'partial-ocr' ? 'notice warn' : 'card-subtle'}
                    style={{ padding: '9px 12px', fontSize: 12.5, marginTop: 8 }}
                  >
                    {src.readStatus === 'partial-ocr' ? (
                      <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <CheckCircle2 size={14} style={{ color: 'var(--ok)', flexShrink: 0, marginTop: 2 }} />
                    )}
                    <span>{src.unreadableReport}</span>
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                  {src.pages.map((p) => (
                    <button
                      key={p.pdfPage}
                      type="button"
                      className="citation-btn"
                      style={{
                        borderColor:
                          isSelected && state.activeViewer.pdfPage === p.pdfPage ? 'var(--accent-ink)' : undefined,
                        fontWeight:
                          isSelected && state.activeViewer.pdfPage === p.pdfPage ? 650 : undefined,
                      }}
                      onClick={() => onViewerSourceChange(src.id, p.pdfPage)}
                    >
                      {p.printedLabel}
                      {p.textLayerEmpty ? ' · img' : ''}
                    </button>
                  ))}
                </div>
              </section>
            );
          })}

          <section className="card-compact" style={{ borderColor: 'var(--warn-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <AlertTriangle size={16} style={{ color: 'var(--warn)' }} />
              <strong style={{ fontSize: 14.5 }}>Not uploaded (reported honestly instead of guessing)</strong>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {MISSING_MATERIALS.map((m) => (
                <div key={m.name} className="card-subtle">
                  <div style={{ fontWeight: 550, fontSize: 13.5, marginBottom: 4 }}>{m.name}</div>
                  <div className="muted" style={{ fontSize: 13 }}>{m.detail}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Quietly tucked secondary settings action out of main study area */}
          <div style={{ paddingTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border)' }}>
            <span className="subtle" style={{ fontSize: 12.5 }}>Local session data is stored in this browser.</span>
            {!confirmReset ? (
              <button type="button" className="btn-ghost" onClick={() => setConfirmReset(true)}>
                <RotateCcw size={14} />
                Reset progress
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-ghost" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ borderColor: 'var(--err-border)', color: 'var(--err)' }}
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                >
                  Confirm reset
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="card sources-viewer-sticky" style={{ padding: 0, overflow: 'hidden', minWidth: 0 }}>
          <PdfSourceViewer
            sources={sources}
            sourceId={state.activeViewer.sourceId}
            pdfPage={state.activeViewer.pdfPage}
            rotation={state.activeViewer.rotation}
            highlightLabel={state.activeViewer.highlightLabel}
            onChangeSource={onViewerSourceChange}
            onChangePage={onViewerPageChange}
            onRotate={onViewerRotate}
          />
        </div>
      </div>
    </div>
  );
};
