interface AutoLocateProgressProps {
  total: number;
  current: number;
  found: number;
  notFound: number;
  currentDrawingTitle: string;
  onCancel: () => void;
}

export function AutoLocateProgress({
  total,
  current,
  found,
  notFound,
  currentDrawingTitle,
  onCancel,
}: AutoLocateProgressProps) {
  const progress = total > 0 ? Math.round((current / total) * 100) : 0;
  const remaining = Math.max(0, total - current);

  return (
    <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
      <div className="mb-2 flex items-center justify-between">
        <span>Auto-locating {current} of {total}</span>
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-amber-300/40 px-2 py-0.5 text-[11px] hover:bg-amber-500/20"
        >
          Cancel
        </button>
      </div>
      <div className="h-1.5 overflow-hidden rounded bg-gray-800">
        <div className="h-full bg-amber-400 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 truncate text-gray-300">{currentDrawingTitle || 'Preparing...'}</p>
      <p className="mt-1 text-gray-400">
        Found: {found} | Not found: {notFound} | Remaining: {remaining}
      </p>
    </div>
  );
}
