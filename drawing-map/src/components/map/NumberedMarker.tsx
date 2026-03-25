import { AdvancedMarker } from '@vis.gl/react-google-maps';

interface NumberedMarkerProps {
  position: { lat: number; lng: number };
  label: string;
  color: string;
  selected: boolean;
  onClick: () => void;
  title: string;
}

export function NumberedMarker({
  position,
  label,
  color,
  selected,
  onClick,
  title,
}: NumberedMarkerProps) {
  return (
    <AdvancedMarker position={position} onClick={onClick} title={title}>
      <div
        className="flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md transition"
        style={{
          backgroundColor: selected ? '#ffffff' : color,
          borderColor: color,
          color: selected ? color : '#ffffff',
          transform: selected ? 'scale(1.1)' : 'scale(1)',
        }}
      >
        {label}
      </div>
    </AdvancedMarker>
  );
}
