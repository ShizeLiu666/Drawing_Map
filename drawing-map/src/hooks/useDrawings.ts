import data from '../data/drawings.json';
import type { Drawing, ProjectConfig } from '../types/drawing';
import { buildSeriesColorMap } from '../config/seriesColors';

export function useDrawings() {
  const project = data.project as ProjectConfig;
  const drawings = data.drawings as Drawing[];
  const seriesColorMap = buildSeriesColorMap(drawings);
  return { project, drawings, seriesColorMap };
}
