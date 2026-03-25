import { useEffect, useMemo, useRef, useState } from 'react';
import { InfoPanel } from './components/InfoPanel';
import { MapView } from './components/MapView';
import { PdfViewerModal } from './components/PdfViewerModal';
import { Sidebar } from './components/Sidebar';
import { buildSeriesColorMap } from './config/seriesColors';
import { useDrawings } from './hooks/useDrawings';
import { autoLocateDrawing, checkBackendHealth } from './utils/autoLocate';
import {
  exportDrawingsJson,
  loadDrawingsFromStorage,
  resetDrawingsStorage,
  saveDrawingsToStorage,
} from './utils/storage';
import type { Drawing } from './types/drawing';

function toPublicPdfUrl(pdfPath: string): string {
  if (pdfPath.startsWith('/drawings/')) {
    return pdfPath;
  }

  const cleaned = pdfPath
    .replace(/^\.\/+/, '')
    .replace(/^drawings\//, '')
    .replace(/^\/+/, '');

  return `/drawings/${cleaned}`;
}

function App() {
  const { project, drawings: defaultDrawings } = useDrawings();
  const [drawingsData, setDrawingsData] = useState<Drawing[]>(
    () => loadDrawingsFromStorage() ?? defaultDrawings,
  );
  const [pdfViewerState, setPdfViewerState] = useState<{
    isOpen: boolean;
    pdfUrl: string;
    drawingTitle: string;
    drawingId: string;
  } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [adminMode, setAdminMode] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [manualPinDrawingId, setManualPinDrawingId] = useState<string | null>(null);
  const [locatingIds, setLocatingIds] = useState<Set<string>>(new Set());
  const [autoLocateProgress, setAutoLocateProgress] = useState<{
    total: number;
    current: number;
    found: number;
    notFound: number;
    currentDrawingTitle: string;
  } | null>(null);
  const batchCancelRef = useRef(false);

  const allSeries = useMemo(
    () => [...new Set(drawingsData.map((drawing) => drawing.series))],
    [drawingsData],
  );

  useEffect(() => {
    if (!activeFilter && allSeries.length > 0) {
      setActiveFilter(allSeries[0]);
      return;
    }
    if (activeFilter && !allSeries.includes(activeFilter) && allSeries.length > 0) {
      setActiveFilter(allSeries[0]);
    }
  }, [activeFilter, allSeries]);

  useEffect(() => {
    saveDrawingsToStorage(drawingsData);
  }, [drawingsData]);

  useEffect(() => {
    checkBackendHealth().then(setBackendOnline);
  }, []);

  useEffect(() => {
    setDrawingsData((prev) => {
      const next = prev.map((drawing) => {
        const normalized = toPublicPdfUrl(drawing.pdf_path);
        return normalized === drawing.pdf_path
          ? drawing
          : {
              ...drawing,
              pdf_path: normalized,
            };
      });

      const changed = next.some((drawing, idx) => drawing !== prev[idx]);
      return changed ? next : prev;
    });
  }, []);

  const seriesColorMap = useMemo(() => buildSeriesColorMap(drawingsData), [drawingsData]);

  const filteredDrawings = useMemo(() => {
    return drawingsData.filter((d) => {
      if (activeFilter && d.series !== activeFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const haystack = [d.id, d.title, d.series, ...d.tags].join(' ').toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [drawingsData, activeFilter, searchQuery]);

  const selectedDrawing = useMemo(
    () => drawingsData.find((drawing) => drawing.id === selectedId) ?? null,
    [drawingsData, selectedId],
  );

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const isVisible = filteredDrawings.some((drawing) => drawing.id === selectedId);
    if (!isVisible) {
      setSelectedId(null);
    }
  }, [filteredDrawings, selectedId]);

  const handleOpenPdf = (drawingId: string) => {
    const drawing = drawingsData.find((d) => d.id === drawingId);
    if (drawing) {
      const pdfUrl = toPublicPdfUrl(drawing.pdf_path);
      setPdfViewerState({
        isOpen: true,
        pdfUrl,
        drawingTitle: drawing.title,
        drawingId: drawing.id,
      });
    }
  };

  const updateDrawing = (drawingId: string, updater: (drawing: Drawing) => Drawing) => {
    setDrawingsData((prev) =>
      prev.map((drawing) => (drawing.id === drawingId ? updater(drawing) : drawing)),
    );
  };

  const locateSingleDrawing = async (drawingId: string): Promise<boolean> => {
    const drawing = drawingsData.find((item) => item.id === drawingId);
    if (!drawing) return false;

    setLocatingIds((prev) => new Set(prev).add(drawingId));
    try {
      const result = await autoLocateDrawing(drawingId);
      if (result.success && result.geo) {
        updateDrawing(drawingId, (item) => ({
          ...item,
          geo: result.geo,
          nonSpatial: false,
          autoLocateData: {
            lotPlans: result.cadastre?.lot_plans ?? [],
            parcelCount: result.cadastre?.parcels_found ?? 0,
            locatedAt: new Date().toISOString(),
            method: result.method ?? 'cadastre',
          },
        }));
        alert(result.message);
        return true;
      }

      alert(result.message);
      return false;
    } finally {
      setLocatingIds((prev) => {
        const next = new Set(prev);
        next.delete(drawingId);
        return next;
      });
    }
  };

  const handleAutoLocateAll = async () => {
    const queue = drawingsData.filter(
      (drawing) => drawing.series === activeFilter && !drawing.geo && !drawing.nonSpatial,
    );
    if (queue.length === 0) return;

    batchCancelRef.current = false;
    let found = 0;
    let notFound = 0;

    setAutoLocateProgress({
      total: queue.length,
      current: 0,
      found: 0,
      notFound: 0,
      currentDrawingTitle: '',
    });

    for (let i = 0; i < queue.length; i++) {
      if (batchCancelRef.current) break;
      const drawing = queue[i];
      setAutoLocateProgress((prev) =>
        prev
          ? {
              ...prev,
              current: i + 1,
              currentDrawingTitle: drawing.title,
            }
          : prev,
      );
      const success = await locateSingleDrawing(drawing.id);
      if (success) found++;
      else notFound++;
      setAutoLocateProgress((prev) =>
        prev
          ? {
              ...prev,
              found,
              notFound,
            }
          : prev,
      );
    }

    setAutoLocateProgress(null);
    alert(`Located ${found} drawings. ${notFound} could not be located.`);
  };

  const handleCancelBatchLocate = () => {
    batchCancelRef.current = true;
  };

  const handleClearLocation = (drawingId: string) => {
    updateDrawing(drawingId, (drawing) => ({
      ...drawing,
      geo: null,
      autoLocateData: undefined,
    }));
  };

  const handleStartManualPin = (drawingId: string) => {
    setSelectedId(drawingId);
    setManualPinDrawingId(drawingId);
  };

  const handlePlaceManualPin = (position: { lat: number; lng: number }) => {
    if (!manualPinDrawingId) return;
    updateDrawing(manualPinDrawingId, (drawing) => ({
      ...drawing,
      geo: {
        type: 'marker',
        coords: [position],
        label: 'Manual pin',
      },
      nonSpatial: false,
      autoLocateData: {
        lotPlans: [],
        parcelCount: 0,
        locatedAt: new Date().toISOString(),
        method: 'manual',
      },
    }));
    setManualPinDrawingId(null);
  };

  const handleMarkNonSpatial = (drawingId: string) => {
    updateDrawing(drawingId, (drawing) => ({
      ...drawing,
      nonSpatial: true,
      geo: null,
      autoLocateData: undefined,
    }));
  };

  const handleReset = () => {
    const confirmed = window.confirm('Reset all saved locations and reload defaults?');
    if (!confirmed) return;
    resetDrawingsStorage();
    setDrawingsData(defaultDrawings);
    setSelectedId(null);
    setManualPinDrawingId(null);
  };

  return (
    <div className="flex h-screen w-screen">
      <Sidebar
        projectName={project.name}
        drawings={filteredDrawings}
        allDrawings={drawingsData}
        totalCount={drawingsData.length}
        allSeries={allSeries}
        seriesColorMap={seriesColorMap}
        selectedId={selectedId}
        onSelectId={setSelectedId}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        projectId={project.id}
        adminMode={adminMode}
        backendOnline={backendOnline}
        onToggleAdminMode={() => setAdminMode((prev) => !prev)}
        onAutoLocateSingle={locateSingleDrawing}
        onAutoLocateAll={handleAutoLocateAll}
        locatingIds={locatingIds}
        autoLocateProgress={autoLocateProgress}
        onCancelBatchLocate={handleCancelBatchLocate}
        onExport={() => exportDrawingsJson(drawingsData)}
        onReset={handleReset}
      />

      <section className="relative h-full flex-1">
        <MapView
          project={project}
          drawings={filteredDrawings}
          selectedId={selectedId}
          activeSeries={activeFilter}
          seriesColorMap={seriesColorMap}
          onSelectDrawing={setSelectedId}
          manualMarkingMode={Boolean(manualPinDrawingId)}
          onPlaceManualPin={handlePlaceManualPin}
          onCancelManualPin={() => setManualPinDrawingId(null)}
        />
        <InfoPanel
          drawing={selectedDrawing}
          seriesColorMap={seriesColorMap}
          adminMode={adminMode}
          onClose={() => setSelectedId(null)}
          onOpenPdf={handleOpenPdf}
          onAutoLocate={locateSingleDrawing}
          onClearLocation={handleClearLocation}
          onStartManualPin={handleStartManualPin}
          onMarkNonSpatial={handleMarkNonSpatial}
        />
        {pdfViewerState?.isOpen ? (
          <PdfViewerModal
            isOpen
            onClose={() => setPdfViewerState(null)}
            pdfUrl={pdfViewerState.pdfUrl}
            drawingTitle={pdfViewerState.drawingTitle}
            drawingId={pdfViewerState.drawingId}
          />
        ) : null}
      </section>
    </div>
  );
}

export default App;
