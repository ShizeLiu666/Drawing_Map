import { getSeriesColor } from '../config/seriesColors';
import type { Drawing } from '../types/drawing';

interface InfoPanelProps {
  drawing: Drawing | null;
  seriesColorMap: Record<string, string>;
  onClose: () => void;
  onOpenPdf: (drawingId: string) => void;
}

export function InfoPanel({
  drawing,
  seriesColorMap,
  onClose,
  onOpenPdf,
}: InfoPanelProps) {
  const isOpen = Boolean(drawing);
  const seriesColor = drawing ? getSeriesColor(drawing.series, seriesColorMap) : '#888888';

  return (
    <div
      className={`absolute bottom-5 left-5 z-20 w-[calc(100%-40px)] max-w-[480px] rounded-xl border border-gray-700 bg-gray-900 p-4 text-gray-100 shadow-xl transition-transform duration-300 ease-out ${
        isOpen ? 'translate-y-0' : 'pointer-events-none translate-y-[130%]'
      }`}
    >
      {drawing ? (
        <>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 text-lg leading-none text-gray-400 transition hover:text-gray-200"
            aria-label="Close details panel"
          >
            ×
          </button>
          <h2 className="pr-8 text-base font-medium text-gray-100">{drawing.title}</h2>
          <p className="mt-1 font-mono text-xs text-gray-400">{drawing.id}</p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-gray-500">Series</dt>
              <dd className="mt-0.5 flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: seriesColor }}
                />
                {drawing.series}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Sheet</dt>
              <dd className="mt-0.5">{drawing.sheet}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Revision</dt>
              <dd className="mt-0.5">{drawing.rev}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Status</dt>
              <dd className="mt-0.5">{drawing.status}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Location</dt>
              <dd className="mt-0.5">
                {drawing.geo ? drawing.geo.label : 'Not yet assigned'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Geo type</dt>
              <dd className="mt-0.5 capitalize">
                {drawing.geo ? drawing.geo.type : 'none'}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenPdf(drawing.id)}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-900 transition hover:bg-white"
            >
              Open PDF
            </button>
            <a
              href={drawing.pdf_path}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-400 transition hover:text-gray-300"
              title="Open in new tab"
            >
              ↗
            </a>
          </div>
        </>
      ) : null}
    </div>
  );
}
