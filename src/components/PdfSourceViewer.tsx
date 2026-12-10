import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, Minimize2, RotateCw, ZoomIn, ZoomOut, AlertTriangle } from 'lucide-react';
import type { SourceDocument } from '../types';
import { getPageMeta } from '../data/sources';
import { isHosted, onPdfFiles, pdfFilesState, resolvePdfUrl, uploadPdfs } from '../sync/cloudSync';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

interface PdfSourceViewerProps {
  sources: SourceDocument[];
  sourceId: string;
  pdfPage: number;
  rotation: 0 | 90 | 180 | 270;
  highlightLabel?: string;
  onChangeSource: (sourceId: string, page?: number) => void;
  onChangePage: (page: number) => void;
  onRotate: () => void;
  headerActions?: React.ReactNode;
}

const PDF_ZOOM_STORAGE_KEY = 'study-forge-pdf-zoom-v1';

function formatSlideRange(nums: number[]): string {
  if (nums.length === 0) return '';
  const ranges: string[] = [];
  let start = nums[0];
  let prev = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === prev + 1) {
      prev = nums[i];
    } else {
      ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = nums[i];
      prev = nums[i];
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
  return ranges.join(', ');
}

export const PdfSourceViewer: React.FC<PdfSourceViewerProps> = ({
  sources,
  sourceId,
  pdfPage,
  rotation,
  highlightLabel,
  onChangeSource,
  onChangePage,
  onRotate,
  headerActions,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState(() => {
    try {
      const saved = parseFloat(localStorage.getItem(PDF_ZOOM_STORAGE_KEY) ?? '');
      if (!Number.isNaN(saved) && saved >= 0.65 && saved <= 2.2) return saved;
    } catch {
      // ignore
    }
    return 1.15;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(PDF_ZOOM_STORAGE_KEY, String(zoom));
    } catch {
      // ignore
    }
  }, [zoom]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);
  const [error, setError] = useState<string | null>(null);
  const [detectedSlides, setDetectedSlides] = useState<number[]>([]);
  const [docPageCount, setDocPageCount] = useState<number | null>(null);

  const activeSource = sources.find((s) => s.id === sourceId) ?? sources[0];
  const [, setPdfTick] = useState(0);
  useEffect(() => {
    const off = onPdfFiles(() => setPdfTick((t) => t + 1));
    return () => {
      off();
    };
  }, []);
  const pdfUrl = activeSource ? resolvePdfUrl(activeSource) : null;
  const missingHosted = isHosted() && !!activeSource && !pdfUrl;
  const pageMeta = getPageMeta(activeSource, pdfPage);
  const totalPages = docPageCount ?? activeSource?.totalPages ?? 1;

  useEffect(() => {
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    async function render() {
      if (!activeSource || !pdfUrl) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      setDetectedSlides([]);

      try {
        const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        setDocPageCount(pdf.numPages);

        const safePage = Math.max(1, Math.min(pdf.numPages, pdfPage));
        const page = await pdf.getPage(safePage);
        if (cancelled) return;

        // Detect professor's printed slide numbers if a PDF page contains multiple slides
        try {
          const tc = await page.getTextContent();
          const nums = new Set<number>();
          for (const item of tc.items) {
            if ('str' in item) {
              const s = item.str.trim();
              const slideMatch = s.match(/^slide\s+(\d{1,3})$/i);
              if (slideMatch) nums.add(parseInt(slideMatch[1], 10));
            }
          }
          const tailItems = tc.items
            .slice(-10)
            .map((it) => ('str' in it ? it.str.trim() : ''))
            .filter(Boolean);
          const trailingNums = tailItems
            .filter((s) => /^\d{1,3}$/.test(s))
            .map((s) => parseInt(s, 10));
          if (trailingNums.length >= 2) {
            for (const n of trailingNums) nums.add(n);
          }
          if (!cancelled && nums.size >= 2) {
            setDetectedSlides(Array.from(nums).sort((a, b) => a - b));
          }
        } catch {
          // ignore text layer extraction failure on graphic-only pages
        }

        const viewport = page.getViewport({ scale: zoom, rotation });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        renderTask = page.render({ canvasContext: ctx, viewport, canvas });
        await renderTask.promise;
        if (!cancelled) setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to render PDF page.');
          setLoading(false);
        }
      }
    }

    render();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // ignore cancel error
        }
      }
    };
  }, [pdfUrl, pdfPage, zoom, rotation]);

  const printedSlides = pageMeta?.slideNumbers ?? (detectedSlides.length >= 2 ? detectedSlides : undefined);

  return (
    <div
      className={`pdf-viewer-wrap ${isFullscreen ? 'pdf-fullscreen' : ''}`}
      data-testid="pdf-source-viewer"
    >
      <div className="pdf-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: '1 1 200px' }}>
          <select
            aria-label="Select source document"
            className="select"
            style={{ padding: '6px 10px', fontSize: 13 }}
            value={activeSource?.id ?? ''}
            onChange={(e) => onChangeSource(e.target.value, 1)}
          >
            {sources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.shortTitle} ({s.kind})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onChangePage(pdfPage - 1)}
            disabled={pdfPage <= 1}
            aria-label="Previous page"
            title="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="mono" style={{ fontSize: 12.5, padding: '0 4px', color: 'var(--text)' }}>
            {pdfPage} / {totalPages}
          </span>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onChangePage(pdfPage + 1)}
            disabled={pdfPage >= totalPages}
            aria-label="Next page"
            title="Next page"
          >
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={() => setZoom((z) => Math.max(0.65, Math.round((z - 0.15) * 100) / 100))}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setZoom((z) => Math.min(2.2, Math.round((z + 0.15) * 100) / 100))}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={onRotate}
            aria-label="Rotate page 90 degrees"
            title="Rotate 90°"
          >
            <RotateCw size={15} />
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setIsFullscreen((f) => !f)}
            aria-label={isFullscreen ? 'Exit full-screen PDF' : 'Full-screen PDF'}
            title={isFullscreen ? 'Exit full-screen (Esc)' : 'Full-screen view'}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
          {activeSource && pdfUrl && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
              title="Open raw PDF in new tab"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={15} />
            </a>
          )}
          {headerActions}
        </div>
      </div>

      {/* Preserved professor printed page / slide info bar */}
      <div
        style={{
          padding: '8px 14px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface-2)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          fontSize: 12.5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="label-tag accent mono">
            {printedSlides
              ? `Slides ${formatSlideRange(printedSlides)} · PDF p. ${pdfPage}`
              : pageMeta
                ? `${pageMeta.printedLabel} (PDF p. ${pdfPage})`
                : `PDF p. ${pdfPage}`}
          </span>
          {pageMeta?.section && <span className="muted">{pageMeta.section}</span>}
        </div>
        {highlightLabel && (
          <span className="label-tag warn mono" style={{ fontSize: 11.5 }}>
            Target: {highlightLabel}
          </span>
        )}
      </div>

      {pageMeta?.textLayerEmpty && (
        <div
          style={{
            padding: '8px 14px',
            background: 'var(--warn-soft)',
            borderBottom: '1px solid var(--warn-border)',
            color: 'var(--warn)',
            fontSize: 12.5,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <AlertTriangle size={14} style={{ flexShrink: 0 }} />
          <span>{pageMeta.readNote ?? 'Image-only PDF page (blank text layer); rendered visually.'}</span>
        </div>
      )}

      <div className="pdf-canvas-area">
        {missingHosted ? (
          <HostedPdfMissing filename={activeSource!.filename} />
        ) : error ? (
          <div className="notice err" style={{ maxWidth: 420 }}>
            <AlertTriangle size={16} />
            <div>
              <strong>Could not render PDF page.</strong>
              <div style={{ marginTop: 4 }}>{error}</div>
            </div>
          </div>
        ) : (
          <div className="pdf-canvas-frame" style={{ opacity: loading ? 0.5 : 1, transition: 'opacity 140ms ease' }}>
            <canvas ref={canvasRef} />
          </div>
        )}
      </div>

      <div className="pdf-page-strip">
        <span>{activeSource?.filename}</span>
        <span>Zoom {Math.round(zoom * 100)}%{rotation ? ` · Rotated ${rotation}°` : ''}</span>
      </div>
    </div>
  );
};


/** Hosted copy only: the original PDF has not been added yet. */
const HostedPdfMissing: React.FC<{ filename: string }> = ({ filename }) => {
  const st = pdfFilesState();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  if (!st.ready) return <div className="pdf-missing">Loading your course files…</div>;
  return (
    <div className="pdf-missing">
      <strong>The original PDF isn’t in your online copy yet.</strong>
      <p>
        Add your course PDFs once (the files in your StudyForge <code>public/sources</code> folder) and they open here on every computer. File needed here: <em>{filename}</em>.
      </p>
      {st.canUpload ? (
        <label className="sx-btn">
          {busy ? 'Adding…' : 'Add course PDFs'}
          <input
            type="file"
            accept="application/pdf,.pdf"
            multiple
            hidden
            disabled={busy}
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              if (!files.length) return;
              setBusy(true);
              const r = await uploadPdfs(files);
              setBusy(false);
              setMsg(`${r.added.length} added${r.skipped.length ? `. Not added (over 32 MB or not a PDF): ${r.skipped.join(', ')}` : ''}.`);
            }}
          />
        </label>
      ) : (
        <p className="sx-dim">Only the owner of this StudyForge copy can add files.</p>
      )}
      {msg && <p className="sx-note">{msg}</p>}
    </div>
  );
};
