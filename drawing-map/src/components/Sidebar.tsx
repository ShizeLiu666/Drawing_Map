import { useEffect, useMemo, useRef } from 'react';
import { getSeriesColor } from '../config/seriesColors';
import { abbreviateSeries } from '../utils/seriesAbbreviation';
import type { Drawing } from '../types/drawing';

type FilterKey = 'ALL' | string;

interface SidebarProps {
  projectName: string;
  drawings: Drawing[];
  totalCount: number;
  allSeries: string[];
  seriesColorMap: Record<string, string>;
  selectedId: string | null;
  onSelectId: (id: string) => void;
  activeFilter: FilterKey;
  onFilterChange: (filter: FilterKey) => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  projectId: string;
}

export function Sidebar({
  projectName,
  drawings,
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
}: SidebarProps) {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const filterButtons = useMemo(
    () => [
      { key: 'ALL', label: 'All' },
      ...allSeries.map((series) => ({
        key: series,
        label: abbreviateSeries(series),
      })),
    ],
    [allSeries],
  );

  const groupedDrawings = useMemo(() => {
    const groups: Record<string, Drawing[]> = {};
    drawings.forEach((drawing) => {
      if (!groups[drawing.series]) {
        groups[drawing.series] = [];
      }
      groups[drawing.series].push(drawing);
    });

    return Object.entries(groups).map(([series, group]) => ({
      series,
      drawings: [...group].sort((a, b) => {
        if (a.sheetNumber && b.sheetNumber) {
          return a.sheetNumber - b.sheetNumber;
        }
        return a.id.localeCompare(b.id);
      }),
    }));
  }, [drawings]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const item = itemRefs.current[selectedId];
    if (item) {
      item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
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

        <div className="rounded-md border border-gray-700 bg-gray-800/50 px-3 py-2 text-xs text-gray-400">
          <span className="font-medium text-gray-300">{projectName}</span>
          <span className="ml-2">{totalCount} drawings</span>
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
            const filterColor =
              filter.key === 'ALL'
                ? '#4b5563'
                : getSeriesColor(filter.key, seriesColorMap);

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
                  <button
                    key={drawing.id}
                    type="button"
                    ref={(el) => {
                      itemRefs.current[drawing.id] = el;
                    }}
                    onClick={() => onSelectId(drawing.id)}
                    className={`w-full rounded-md border border-transparent bg-gray-900 p-3 text-left transition hover:bg-gray-800/80 ${
                      isUnlocated ? 'opacity-60' : ''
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
                    </div>
                  </button>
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
