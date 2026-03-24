export function MapLegend() {
  return (
    <div className="absolute top-3 right-3 z-10 rounded-md bg-gray-900/90 p-3 text-xs text-gray-100 shadow-md">
      <div className="space-y-1 text-gray-200">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full border border-orange-500 bg-white" />
          <span>Project site</span>
        </div>
      </div>
    </div>
  );
}
