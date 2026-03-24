import { useEffect, useMemo, useState } from 'react';
import { InfoPanel } from './components/InfoPanel';
import { MapView } from './components/MapView';
import { PdfViewerModal } from './components/PdfViewerModal';
import { Sidebar } from './components/Sidebar';
import { useDrawings } from './hooks/useDrawings';

function App() {
  const { project, drawings: drawingsData, seriesColorMap } = useDrawings();
  const [pdfViewerState, setPdfViewerState] = useState<{
    isOpen: boolean;
    pdfUrl: string;
    drawingTitle: string;
    drawingId: string;
  } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'ALL' | string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allSeries = useMemo(
    () => [...new Set(drawingsData.map((drawing) => drawing.series))],
    [drawingsData],
  );

  const filteredDrawings = useMemo(() => {
    return drawingsData.filter((d) => {
      if (activeFilter !== 'ALL' && d.series !== activeFilter) return false;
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
      setPdfViewerState({
        isOpen: true,
        pdfUrl: drawing.pdf_path,
        drawingTitle: drawing.title,
        drawingId: drawing.id,
      });
    }
  };

  return (
    <div className="flex h-screen w-screen">
      <Sidebar
        projectName={project.name}
        drawings={filteredDrawings}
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
      />

      <section className="relative h-full flex-1">
        <MapView
          project={project}
          drawings={filteredDrawings}
          selectedId={selectedId}
        />
        <InfoPanel
          drawing={selectedDrawing}
          seriesColorMap={seriesColorMap}
          onClose={() => setSelectedId(null)}
          onOpenPdf={handleOpenPdf}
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
