import { APIProvider, Map, useMap } from '@vis.gl/react-google-maps';
import { MapLegend } from './map/MapLegend';
import { ProjectPin } from './map/ProjectPin';
import type { Drawing, ProjectConfig } from '../types/drawing';
import { useEffect } from 'react';

interface MapViewProps {
  project: ProjectConfig;
  drawings: Drawing[];
  selectedId: string | null;
}

interface MapSelectionControllerProps {
  drawings: Drawing[];
  selectedId: string | null;
}

function MapSelectionController({ drawings, selectedId }: MapSelectionControllerProps) {
  const map = useMap();

  useEffect(() => {
    const googleMaps = (globalThis as { google?: any }).google;
    if (!map || !googleMaps?.maps || !selectedId) {
      return;
    }

    const selectedDrawing = drawings.find((drawing) => drawing.id === selectedId);
    if (!selectedDrawing) {
      return;
    }

    if (!selectedDrawing.geo) {
      return;
    }

    const coords = selectedDrawing.geo.coords;
    if (coords.length === 0) {
      return;
    }

    if (selectedDrawing.geo.type === 'marker') {
      map.panTo(coords[0]);
      map.setZoom(16);
      return;
    }

    const bounds = new googleMaps.maps.LatLngBounds();
    coords.forEach((coord: { lat: number; lng: number }) => bounds.extend(coord));
    map.fitBounds(bounds, 80);
  }, [map, drawings, selectedId]);

  return null;
}

export function MapView({
  project,
  drawings,
  selectedId,
}: MapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

  return (
    <APIProvider apiKey={apiKey}>
      <>
        <Map
          mapId="drawing-map"
          mapTypeId="hybrid"
          defaultCenter={project.center}
          defaultZoom={project.zoom}
          restriction={{
            latLngBounds: project.bounds,
            strictBounds: false,
          }}
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={false}
          style={{ width: '100%', height: '100%' }}
        >
          <ProjectPin />
          <MapSelectionController drawings={drawings} selectedId={selectedId} />
        </Map>
        <MapLegend />
      </>
    </APIProvider>
  );
}
