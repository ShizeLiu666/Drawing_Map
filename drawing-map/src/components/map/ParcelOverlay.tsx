import { useEffect } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import { getSeriesColor } from '../../config/seriesColors';
import type { Drawing } from '../../types/drawing';

interface ParcelOverlayProps {
  drawing: Drawing | null;
  seriesColorMap: Record<string, string>;
}

export function ParcelOverlay({ drawing, seriesColorMap }: ParcelOverlayProps) {
  const map = useMap();

  useEffect(() => {
    const googleMaps = (globalThis as { google?: any }).google;
    if (!map || !googleMaps?.maps || !drawing?.autoLocateData?.parcels?.length) {
      return;
    }

    const color = getSeriesColor(drawing.series, seriesColorMap);
    const polygons = drawing.autoLocateData.parcels.map(
      (ringSet) =>
        new googleMaps.maps.Polygon({
          paths: ringSet.map((ring) => ring.map(([lng, lat]) => ({ lat, lng }))),
          strokeColor: color,
          strokeOpacity: 0.6,
          strokeWeight: 2,
          fillColor: color,
          fillOpacity: 0.2,
          clickable: false,
          map,
        }),
    );

    return () => polygons.forEach((polygon) => polygon.setMap(null));
  }, [map, drawing, seriesColorMap]);

  return null;
}
