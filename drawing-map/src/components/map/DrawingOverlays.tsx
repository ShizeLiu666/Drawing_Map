import type { Drawing } from '../../types/drawing';

interface DrawingOverlaysProps {
  drawings: Drawing[];
  seriesColorMap: Record<string, string>;
  onSelect: (id: string) => void;
  selectedId: string | null;
}

export function DrawingOverlays({
  drawings: _drawings,
  seriesColorMap: _seriesColorMap,
  onSelect: _onSelect,
  selectedId: _selectedId,
}: DrawingOverlaysProps) {
  return null;
}
