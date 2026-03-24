export interface GeoLocation {
  type: 'marker' | 'polyline' | 'polygon';
  coords: Array<{ lat: number; lng: number }>;
  label: string;
}

export interface Drawing {
  id: string;
  filename: string;
  title: string;
  series: string;
  discipline: string;
  standard: string;
  sheet: string;
  sheetNumber: number;
  sheetTotal: number;
  rev: string;
  status: string;
  pdf_path: string;
  tags: string[];
  geo: GeoLocation | null;
}

export type LocatedDrawing = Drawing & { geo: GeoLocation };

export interface ProjectConfig {
  id: string;
  name: string;
  center: { lat: number; lng: number };
  zoom: number;
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}
