import type { Drawing } from '../types/drawing';

const SERIES_PALETTE = [
  '#f0883e',
  '#58a6ff',
  '#bc8cff',
  '#3fb950',
  '#f778ba',
  '#d2a8ff',
  '#79c0ff',
  '#56d364',
  '#ffa657',
  '#ff7b72',
];

export function buildSeriesColorMap(drawings: Drawing[]): Record<string, string> {
  const uniqueSeries = [...new Set(drawings.map((d) => d.series))];
  const colorMap: Record<string, string> = {};
  uniqueSeries.forEach((series, i) => {
    colorMap[series] = SERIES_PALETTE[i % SERIES_PALETTE.length];
  });
  return colorMap;
}

export function getSeriesColor(series: string, colorMap: Record<string, string>): string {
  return colorMap[series] ?? '#888888';
}
