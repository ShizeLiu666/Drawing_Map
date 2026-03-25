import { getSeriesColor } from '../config/seriesColors';
import type { Drawing } from '../types/drawing';

interface InfoPanelProps {
  drawing: Drawing | null;
  seriesColorMap: Record<string, string>;
  adminMode: boolean;
  onClose: () => void;
  onOpenPdf: (drawingId: string) => void;
  onAutoLocate: (drawingId: string) => void;
  onClearLocation: (drawingId: string) => void;
  onStartManualPin: (drawingId: string) => void;
  onMarkNonSpatial: (drawingId: string) => void;
}

export function InfoPanel({
  drawing,
  seriesColorMap,
  adminMode,
  onClose,
  onOpenPdf,
  onAutoLocate,
  onClearLocation,
  onStartManualPin,
  onMarkNonSpatial,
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
            {drawing.geo ? (
              <div>
                <dt className="text-xs text-gray-500">Coordinates</dt>
                <dd className="mt-0.5 text-xs text-gray-300">
                  {drawing.geo.coords[0].lat.toFixed(6)}, {drawing.geo.coords[0].lng.toFixed(6)}
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs text-gray-500">Geo type</dt>
              <dd className="mt-0.5 capitalize">
                {drawing.geo ? drawing.geo.type : 'none'}
              </dd>
            </div>
            {drawing.autoLocateData ? (
              <>
                <div>
                  <dt className="text-xs text-gray-500">Located via</dt>
                  <dd className="mt-0.5">
                    {drawing.autoLocateData.method === 'keyplan' ? (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-xs text-emerald-300">
                        Located via Key Plan
                      </span>
                    ) : drawing.autoLocateData.method === 'cadastre' ? (
                      <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-xs text-blue-300">
                        Located via cadastre
                      </span>
                    ) : (
                      <span className="rounded bg-gray-700 px-1.5 py-0.5 text-xs text-gray-300">
                        {drawing.autoLocateData.method ?? 'manual'}
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Parcels</dt>
                  <dd className="mt-0.5">{drawing.autoLocateData.parcelCount}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-gray-500">Lot/plans</dt>
                  <dd className="mt-0.5 text-xs text-gray-300">
                    {drawing.autoLocateData.lotPlans.join(', ')}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-gray-500">Located at</dt>
                  <dd className="mt-0.5 text-xs text-gray-300">
                    {new Date(drawing.autoLocateData.locatedAt).toLocaleString()}
                  </dd>
                </div>
              </>
            ) : null}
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
          {adminMode ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {!drawing.geo ? (
                <>
                  <button
                    type="button"
                    onClick={() => onAutoLocate(drawing.id)}
                    className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-xs text-amber-200 transition hover:bg-amber-500/25"
                  >
                    Auto-locate
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartManualPin(drawing.id)}
                    className="rounded border border-gray-600 px-2 py-1 text-xs text-gray-200 transition hover:bg-gray-700"
                  >
                    Place manually
                  </button>
                  {!drawing.nonSpatial ? (
                    <button
                      type="button"
                      onClick={() => onMarkNonSpatial(drawing.id)}
                      className="rounded border border-gray-600 px-2 py-1 text-xs text-gray-300 transition hover:bg-gray-700"
                    >
                      Mark non-spatial
                    </button>
                  ) : null}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onAutoLocate(drawing.id)}
                    className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-xs text-amber-200 transition hover:bg-amber-500/25"
                  >
                    Re-locate
                  </button>
                  <button
                    type="button"
                    onClick={() => onClearLocation(drawing.id)}
                    className="rounded border border-gray-600 px-2 py-1 text-xs text-gray-200 transition hover:bg-gray-700"
                  >
                    Clear location
                  </button>
                </>
              )}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
