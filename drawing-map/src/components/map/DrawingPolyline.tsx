import { useEffect } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import type { LocatedDrawing } from '../../types/drawing';

interface DrawingPolylineProps {
  drawing: LocatedDrawing;
  color: string;
  onSelect: (id: string) => void;
  selected: boolean;
  dimmed: boolean;
}

export function DrawingPolyline({
  drawing,
  color,
  onSelect,
  selected,
  dimmed,
}: DrawingPolylineProps) {
  const map = useMap();

  useEffect(() => {
    const googleMaps = (globalThis as { google?: any }).google;

    if (!map || !googleMaps?.maps) {
      return;
    }

    const polyline = new googleMaps.maps.Polyline({
      path: drawing.geo.coords,
      strokeColor: color,
      strokeOpacity: selected ? 1 : dimmed ? 0.3 : 0.85,
      strokeWeight: selected ? 6 : 4,
      clickable: true,
      map,
    });

    const clickListener = polyline.addListener('click', () => {
      onSelect(drawing.id);
    });

    return () => {
      clickListener.remove();
      polyline.setMap(null);
    };
  }, [map, color, drawing.id, drawing.geo.coords, onSelect, selected, dimmed]);

  return null;
}
