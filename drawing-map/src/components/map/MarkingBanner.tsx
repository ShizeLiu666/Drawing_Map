interface MarkingBannerProps {
  isActive: boolean;
  onCancel: () => void;
}

export function MarkingBanner({ isActive, onCancel }: MarkingBannerProps) {
  if (!isActive) return null;

  return (
    <div className="absolute top-3 left-1/2 z-20 -translate-x-1/2 rounded-md border border-amber-500/50 bg-gray-900/95 px-3 py-2 text-xs text-amber-200 shadow">
      Click on the map to place a manual location pin.
      <button
        type="button"
        onClick={onCancel}
        className="ml-3 rounded border border-amber-300/40 px-2 py-0.5 hover:bg-amber-500/20"
      >
        Cancel
      </button>
    </div>
  );
}
