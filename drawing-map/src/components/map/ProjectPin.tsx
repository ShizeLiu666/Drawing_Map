import { AdvancedMarker } from '@vis.gl/react-google-maps';

const PROJECT_SITE = { lat: -28.7019, lng: 150.9576 };

export function ProjectPin() {
  return (
    <AdvancedMarker
      position={PROJECT_SITE}
      title="BSF1 — 269 McNultys Rd, Beebo QLD"
    >
      <div
        className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-orange-500 bg-white text-[10px] font-bold text-orange-600 shadow-md"
      >
        BSF1
      </div>
    </AdvancedMarker>
  );
}
