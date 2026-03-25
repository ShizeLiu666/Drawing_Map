import { getSeriesColor } from '../../config/seriesColors';
import { NumberedMarker } from './NumberedMarker';
import type { Drawing } from '../../types/drawing';

interface SeriesMarkersProps {
  drawings: Drawing[];
  activeSeries: string;
  selectedId: string | null;
  seriesColorMap: Record<string, string>;
  onSelect: (id: string) => void;
}

export function SeriesMarkers({
  drawings,
  activeSeries,
  selectedId,
  seriesColorMap,
  onSelect,
}: SeriesMarkersProps) {
  const locatedSeriesDrawings = drawings.filter(
    (drawing) => drawing.series === activeSeries && drawing.geo?.coords[0],
  );

  return (
    <>
      {locatedSeriesDrawings.map((drawing) => (
        <NumberedMarker
          key={drawing.id}
          position={drawing.geo!.coords[0]}
          label={drawing.sheetNumber > 0 ? String(drawing.sheetNumber) : '•'}
          color={getSeriesColor(drawing.series, seriesColorMap)}
          selected={drawing.id === selectedId}
          onClick={() => onSelect(drawing.id)}
          title={`${drawing.id} — ${drawing.title}`}
        />
      ))}
    </>
  );
}
