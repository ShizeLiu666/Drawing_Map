import type { GeoLocation } from '../types/drawing';

const API_BASE = 'http://localhost:8000';

export interface AutoLocateResult {
  success: boolean;
  method: 'keyplan' | 'cadastre' | null;
  keyplan: {
    pixel_fraction: { x: number; y: number };
    lat: number;
    lng: number;
  } | null;
  cadastre: {
    lot_plans: string[];
    parcels_found: number;
    errors: string[];
  } | null;
  geo: GeoLocation | null;
  message: string;
  drawing_id: string;
  pdf_file: string;
}

export async function autoLocateDrawing(drawingId: string): Promise<AutoLocateResult> {
  try {
    const response = await fetch(`${API_BASE}/api/auto-locate/${encodeURIComponent(drawingId)}`);
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    return {
      success: false,
      method: null,
      keyplan: null,
      cadastre: null,
      geo: null,
      message: `Backend error: ${String(error)}. Is the Python backend running on port 8000?`,
      drawing_id: drawingId,
      pdf_file: '',
    };
  }
}

export async function autoLocateBatch(drawingIds: string[]): Promise<{
  total: number;
  located: number;
  failed: number;
  results: AutoLocateResult[];
}> {
  try {
    const response = await fetch(`${API_BASE}/api/auto-locate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drawing_ids: drawingIds }),
    });
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    return {
      total: drawingIds.length,
      located: 0,
      failed: drawingIds.length,
      results: drawingIds.map((id) => ({
        success: false,
        method: null,
        keyplan: null,
        cadastre: null,
        geo: null,
        message: `Backend error: ${String(error)}`,
        drawing_id: id,
        pdf_file: '',
      })),
    };
  }
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/api/health`);
    return response.ok;
  } catch {
    return false;
  }
}
