import { useEffect, useMemo, useState } from 'react';

interface PdfViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string;
  drawingTitle: string;
  drawingId: string;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 2;
const STEP = 0.25;
const PRESET_SCALES = [0.75, 1, 1.25, 1.5, 2];

function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

export function PdfViewerModal({
  isOpen,
  onClose,
  pdfUrl,
  drawingTitle,
  drawingId,
}: PdfViewerModalProps) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        setScale((prev) => clampScale(prev + STEP));
        return;
      }

      if (event.key === '-') {
        event.preventDefault();
        setScale((prev) => clampScale(prev - STEP));
        return;
      }

      if (event.key === '0') {
        event.preventDefault();
        setScale(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setScale(1);
    }
  }, [isOpen, pdfUrl]);

  const scalePercent = useMemo(() => Math.round(scale * 100), [scale]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70">
      <div className="fixed inset-4 z-50 flex flex-col overflow-hidden rounded-xl border border-gray-700 bg-gray-900 shadow-2xl sm:inset-8">
        <header className="flex items-center justify-between gap-4 border-b border-gray-700 bg-gray-800 px-4 py-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium text-gray-100">{drawingTitle}</h3>
            <p className="truncate font-mono text-xs text-gray-400">{drawingId}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setScale((prev) => clampScale(prev - STEP))}
              className="rounded border border-gray-600 px-2 py-1 text-sm text-gray-200 transition hover:bg-gray-700"
              aria-label="Zoom out"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setScale((prev) => clampScale(prev + STEP))}
              className="rounded border border-gray-600 px-2 py-1 text-sm text-gray-200 transition hover:bg-gray-700"
              aria-label="Zoom in"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setScale(1)}
              className="rounded border border-gray-600 px-2 py-1 text-sm text-gray-200 transition hover:bg-gray-700"
              aria-label="Reset zoom"
            >
              ↺
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-gray-600 px-2 py-1 text-sm text-gray-200 transition hover:bg-gray-700"
              aria-label="Close PDF viewer"
            >
              ×
            </button>
          </div>
        </header>

        <div className="relative flex-1 overflow-auto bg-gray-950">
          <div
            className="h-full min-h-full"
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              width: `${100 / scale}%`,
              height: `${100 / scale}%`,
            }}
          >
            <iframe
              src={pdfUrl}
              className="h-full min-h-full w-full border-0"
              title={drawingTitle}
            />
          </div>
        </div>

        <footer className="flex items-center gap-2 border-t border-gray-700 bg-gray-800 px-4 py-2">
          <span className="mr-2 text-xs text-gray-400">Zoom:</span>
          {PRESET_SCALES.map((preset) => {
            const active = Math.abs(scale - preset) < 0.01;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setScale(preset)}
                className={`rounded px-2 py-1 text-xs transition ${
                  active
                    ? 'bg-amber-500/25 text-amber-300'
                    : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                }`}
              >
                {Math.round(preset * 100)}%
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setScale(1)}
            className="rounded bg-gray-700 px-2 py-1 text-xs text-gray-200 transition hover:bg-gray-600"
          >
            Fit
          </button>
          <span className="ml-auto text-xs text-gray-400">{scalePercent}%</span>
        </footer>
      </div>
    </div>
  );
}
