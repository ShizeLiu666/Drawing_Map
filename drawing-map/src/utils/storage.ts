import type { Drawing } from '../types/drawing';

const STORAGE_KEY = 'drawing-map-data-v1';

export function loadDrawingsFromStorage(): Drawing[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Drawing[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDrawingsToStorage(drawings: Drawing[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drawings));
  } catch {
    // ignore storage write failures
  }
}

export function resetDrawingsStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage remove failures
  }
}

export function exportDrawingsJson(drawings: Drawing[]): void {
  const blob = new Blob([JSON.stringify(drawings, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'drawings-data.json';
  a.click();
  URL.revokeObjectURL(url);
}
