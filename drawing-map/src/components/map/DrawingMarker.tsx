import { AdvancedMarker } from '@vis.gl/react-google-maps';
import type { LocatedDrawing } from '../../types/drawing';

interface DrawingMarkerProps {
  drawing: LocatedDrawing;
  color: string;
  onSelect: (id: string) => void;
  selected: boolean;
  dimmed: boolean;
}

export function DrawingMarker({
  drawing,
  color,
  onSelect,
  selected,
  dimmed,
}: DrawingMarkerProps) {
  const position = drawing.geo.coords[0];

  if (!position) {
    return null;
  }

  return (
    <AdvancedMarker
      position={position}
      title={drawing.geo.label}
      onClick={() => onSelect(drawing.id)}
    >
      <div
        style={{
          width: selected ? 20 : 16,
          height: selected ? 20 : 16,
          borderRadius: '9999px',
          backgroundColor: selected ? '#ffffff' : color,
          border: `2px solid ${selected ? color : '#ffffff'}`,
          boxShadow: selected
            ? '0 2px 8px rgba(0, 0, 0, 0.5)'
            : '0 1px 4px rgba(0, 0, 0, 0.35)',
          opacity: dimmed ? 0.5 : 1,
          transition: 'all 200ms ease-out',
        }}
      />
    </AdvancedMarker>
  );
}
