import { useEffect, useMemo, useRef } from 'react';
import { AutoLocateProgress } from './admin/AutoLocateProgress';
import { ExportButton } from './admin/ExportButton';
import { getSeriesColor } from '../config/seriesColors';
import { abbreviateSeries } from '../utils/seriesAbbreviation';
import type { Drawing } from '../types/drawing';

interface SidebarProps {
  projectName: string;
  drawings: Drawing[];
  allDrawings: Drawing[];
  totalCount: number;
  allSeries: string[];
  seriesColorMap: Record<string, string>;
  selectedId: string | null;
  onSelectId: (id: string) => void;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  projectId: string;
  adminMode: boolean;
  backendOnline: boolean;
  onToggleAdminMode: () => void;
  onAutoLocateSingle: (id: string) => void;
  onAutoLocateAll: () => void;
  locatingIds: Set<string>;
  autoLocateProgress: {
    total: number;
    current: number;
    found: number;
    notFound: number;
    currentDrawingTitle: string;
  } | null;
  onCancelBatchLocate: () => void;
  onExport: () => void;
  onReset: () => void;
}

export function Sidebar({
  projectName,
  drawings,
  allDrawings,
  totalCount,
  allSeries,
  seriesColorMap,
  selectedId,
  onSelectId,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchQueryChange,
  projectId,
  adminMode,
  backendOnline,
  onToggleAdminMode,
  onAutoLocateSingle,
  onAutoLocateAll,
  locatingIds,
  autoLocateProgress,
  onCancelBatchLocate,
  onExport,
  onReset,
}: SidebarProps) {
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const filterButtons = useMemo(() => {
    return allSeries.map((series) => ({
      key: series,
      label: abbreviateSeries(series),
    }));
  }, [allSeries]);

  const groupedDrawings = useMemo(() => {
    const groups: Record<string, Drawing[]> = {};
    drawings.forEach((drawing) => {
      if (!groups[drawing.series]) groups[drawing.series] = [];
      groups[drawing.series].push(drawing);
    });
    return Object.entries(groups).map(([series, group]) => ({
      series,
      drawings: [...group].sort((a, b) => {
        if (a.sheetNumber && b.sheetNumber) return a.sheetNumber - b.sheetNumber;
        return a.id.localeCompare(b.id);
      }),
    }));
  }, [drawings]);

  const unlocatedInActiveSeries = useMemo(() => {
    return allDrawings.filter(
      (drawing) => drawing.series === activeFilter && !drawing.geo && !drawing.nonSpatial,
    ).length;
  }, [allDrawings, activeFilter]);

  useEffect(() => {
    if (!selectedId) return;
    const item = itemRefs.current[selectedId];
    if (item) item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId]);

  return (
    <aside className="flex h-full w-[340px] flex-col border-r border-gray-800 bg-gray-900 text-gray-100">
      <div className="space-y-4 border-b border-gray-800 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gray-800 text-xs font-semibold">
              DM
            </div>
            <h1 className="text-lg font-semibold">Drawing Map</h1>
          </div>
          <span className="rounded-full border border-gray-700 bg-gray-800 px-2 py-1 text-xs text-gray-300">
            {projectId}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-md border border-gray-700 bg-gray-800/50 px-3 py-2 text-xs">
          <div>
            <span className="font-medium text-gray-300">Admin</span>
            <span className={`ml-2 ${adminMode ? 'text-amber-300' : 'text-gray-500'}`}>
              {adminMode ? 'ON' : 'OFF'}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleAdminMode}
            className={`rounded border px-2 py-1 transition ${
              adminMode
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                : 'border-gray-600 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Edit
          </button>
        </div>

        <div className="rounded-md border border-gray-700 bg-gray-800/50 px-3 py-2 text-xs text-gray-400">
          <span className="font-medium text-gray-300">{projectName}</span>
          <span className="ml-2">{totalCount} drawings</span>
          <span className="ml-3 inline-flex items-center gap-1">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                backendOnline ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            <span className={backendOnline ? 'text-emerald-300' : 'text-red-300'}>
              {backendOnline ? 'Backend online' : 'Backend offline - start Python server'}
            </span>
          </span>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(event) => onSearchQueryChange(event.target.value)}
          placeholder="Search drawings..."
          className="w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 outline-none transition focus:border-gray-500"
        />

        <div className="flex flex-wrap gap-2">
          {filterButtons.map((filter) => {
            const isActive = activeFilter === filter.key;
            const filterColor = getSeriesColor(filter.key, seriesColorMap);
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => onFilterChange(filter.key)}
                className="rounded-full border px-2.5 py-1 text-xs transition"
                style={{
                  borderColor: isActive ? filterColor : '#374151',
                  backgroundColor: isActive ? filterColor : '#111827',
                  color: isActive ? '#ffffff' : '#9ca3af',
                }}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {adminMode ? (
          <>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onAutoLocateAll}
                disabled={Boolean(autoLocateProgress) || unlocatedInActiveSeries === 0}
                className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-xs text-amber-200 transition hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Auto-locate all
              </button>
              <ExportButton onExport={onExport} />
              <button
                type="button"
                onClick={onReset}
                className="rounded border border-gray-600 px-2 py-1 text-xs text-gray-200 transition hover:bg-gray-700"
              >
                Reset
              </button>
            </div>
            {autoLocateProgress ? (
              <AutoLocateProgress
                total={autoLocateProgress.total}
                current={autoLocateProgress.current}
                found={autoLocateProgress.found}
                notFound={autoLocateProgress.notFound}
                currentDrawingTitle={autoLocateProgress.currentDrawingTitle}
                onCancel={onCancelBatchLocate}
              />
            ) : null}
          </>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-2">
          {groupedDrawings.map((group) => (
            <section key={group.series} className="space-y-1">
              <div className="sticky top-0 z-10 bg-gray-900/95 px-2 py-1 text-[11px] text-gray-500">
                {abbreviateSeries(group.series)}
              </div>
              {group.drawings.map((drawing) => {
                const seriesColor = getSeriesColor(drawing.series, seriesColorMap);
                const isSelected = selectedId === drawing.id;
                const isUnlocated = drawing.geo === null;
                return (
                  <div
                    key={drawing.id}
                    ref={(el) => {
                      itemRefs.current[drawing.id] = el;
                    }}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectId(drawing.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelectId(drawing.id);
                      }
                    }}
                    className={`w-full cursor-pointer rounded-md border border-transparent bg-gray-900 p-3 text-left transition hover:bg-gray-800/80 ${
                      isUnlocated ? 'opacity-70' : ''
                    }`}
                    style={{
                      borderLeftColor: seriesColor,
                      borderLeftWidth: isSelected ? 3 : 1,
                      backgroundColor: isSelected ? '#1f2937' : undefined,
                    }}
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: seriesColor }}
                      />
                      <span className="font-mono text-xs text-gray-400">{drawing.id}</span>
                    </div>
                    <p className="text-sm text-gray-100">{drawing.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                      <span>Rev {drawing.rev}</span>
                      <span>{drawing.status}</span>
                      <span className="rounded border border-gray-700 px-1.5 py-0.5 text-gray-300">
                        {drawing.geo?.type ?? 'none'}
                      </span>
                      {isUnlocated ? (
                        <span className="rounded-full border border-gray-700 bg-gray-800 px-2 py-0.5 text-[10px] text-gray-500">
                          no location
                        </span>
                      ) : null}
                      {drawing.nonSpatial ? (
                        <span className="rounded-full border border-gray-700 bg-gray-800 px-2 py-0.5 text-[10px] text-gray-500">
                          non-spatial
                        </span>
                      ) : null}
                      {drawing.autoLocateData?.method ? (
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] ${
                            drawing.autoLocateData.method === 'keyplan'
                              ? 'border-emerald-600/40 bg-emerald-500/10 text-emerald-300'
                              : drawing.autoLocateData.method === 'cadastre'
                                ? 'border-blue-600/40 bg-blue-500/10 text-blue-300'
                                : 'border-gray-600 bg-gray-800 text-gray-300'
                          }`}
                        >
                          {drawing.autoLocateData.method}
                        </span>
                      ) : null}
                    </div>
                    {adminMode ? (
                      <div className="mt-2 flex items-center gap-2">
                        {!drawing.geo && !drawing.nonSpatial ? (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              onAutoLocateSingle(drawing.id);
                            }}
                            disabled={locatingIds.has(drawing.id)}
                            className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-200 transition hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {locatingIds.has(drawing.id) ? 'Locating...' : 'Locate'}
                          </button>
                        ) : null}
                        {!drawing.geo && !drawing.nonSpatial ? (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              onSelectId(drawing.id);
                            }}
                            className="rounded border border-gray-600 px-2 py-0.5 text-[11px] text-gray-300 transition hover:bg-gray-700"
                          >
                            Manual
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </section>
          ))}
          {drawings.length === 0 ? (
            <div className="rounded-md border border-gray-800 bg-gray-900 p-3 text-sm text-gray-500">
              No drawings match current filters.
            </div>
          ) : null}
        </div>
      </div>

      <footer className="border-t border-gray-800 px-4 py-3 text-xs text-gray-400">
        {drawings.length} of {totalCount} drawings
      </footer>
    </aside>
  );
}
