interface ExportButtonProps {
  onExport: () => void;
}

export function ExportButton({ onExport }: ExportButtonProps) {
  return (
    <button
      type="button"
      onClick={onExport}
      className="rounded border border-gray-600 px-2 py-1 text-xs text-gray-200 transition hover:bg-gray-700"
    >
      Export JSON
    </button>
  );
}
