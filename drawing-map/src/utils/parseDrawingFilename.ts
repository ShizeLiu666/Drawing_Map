export interface ParsedDrawing {
  id: string;
  filename: string;
  title: string;
  series: string;
  discipline: string;
  standard: string;
  sheet: string;
  sheetNumber: number;
  sheetTotal: number;
}

function toTitleCase(value: string): string {
  const lower = value.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export function parseDrawingFilename(filename: string): ParsedDrawing {
  const segments = filename.split(' - ').map((segment) => segment.trim());
  const id = segments[0] ?? '';
  const series = segments[1] ?? '';
  const discipline = id.split('-')[2] ?? '';

  let standard = '';
  let sheet = '';
  let sheetNumber = 0;
  let sheetTotal = 0;

  segments.slice(2).forEach((segment) => {
    const sheetMatch = segment.match(/^SHEET\s+(\d{1,2})\s+OF\s+(\d{1,2})$/i);
    if (sheetMatch) {
      sheetNumber = Number(sheetMatch[1]);
      sheetTotal = Number(sheetMatch[2]);
      const formattedNumber = String(sheetNumber).padStart(2, '0');
      const formattedTotal = String(sheetTotal).padStart(2, '0');
      sheet = `${formattedNumber} OF ${formattedTotal}`;
      return;
    }

    if (!standard) {
      standard = segment;
    }
  });

  const readableSeries = toTitleCase(series);
  const readableStandard = standard ? ` \u2014 ${standard}` : '';
  const readableSheet =
    sheetNumber > 0 && sheetTotal > 0
      ? ` \u2014 sheet ${String(sheetNumber).padStart(2, '0')}/${String(sheetTotal).padStart(2, '0')}`
      : '';
  const title = `${readableSeries}${readableStandard}${readableSheet}`.trim();

  return {
    id,
    filename,
    title,
    series,
    discipline,
    standard,
    sheet,
    sheetNumber,
    sheetTotal,
  };
}
