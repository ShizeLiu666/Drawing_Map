import { useEffect } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import type { LocatedDrawing } from '../../types/drawing';

interface DrawingPolygonProps {
  drawing: LocatedDrawing;
  color: string;
  onSelect: (id: string) => void;
  selected: boolean;
  dimmed: boolean;
}

export function DrawingPolygon({
  drawing,
  color,
  onSelect,
  selected,
  dimmed,
}: DrawingPolygonProps) {
  const map = useMap();

  useEffect(() => {
    const googleMaps = (globalThis as { google?: any }).google;

    if (!map || !googleMaps?.maps) {
      return;
    }

    const polygon = new googleMaps.maps.Polygon({
      paths: drawing.geo.coords,
      strokeColor: color,
      strokeOpacity: selected ? 1 : dimmed ? 0.3 : 0.8,
      strokeWeight: selected ? 3 : 2,
      fillColor: color,
      fillOpacity: selected ? 0.35 : dimmed ? 0.08 : 0.2,
      clickable: true,
      map,
    });

    const clickListener = polygon.addListener('click', () => {
      onSelect(drawing.id);
    });

    return () => {
      clickListener.remove();
      polygon.setMap(null);
    };
  }, [map, color, drawing.id, drawing.geo.coords, onSelect, selected, dimmed]);

  return null;
}
