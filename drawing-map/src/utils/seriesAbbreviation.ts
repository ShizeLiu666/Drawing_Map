const ABBREVIATIONS: Record<string, string> = {
  'GENERAL ARRANGEMENT PLAN': 'GA Plan',
  'ROAD SIGNS AND ROAD MARKING': 'Road Signs',
  'ANNOTATED CROSS SECTIONS': 'Cross Sections',
  'SWEPT PATH ANALYSIS': 'Swept Path',
  'INTERSECTION SET OUT PLANS': 'Intersection',
  LONGSECTION: 'Longsection',
  'CIVIL WORKS COVER SHEET': 'Cover Sheet',
  'CIVIL WORKS GENERAL NOTES': 'General Notes',
  BOQ: 'BOQ',
  'TYPICAL ROAD CROSS SECTION DETAILS': 'Typical XS',
};

export function abbreviateSeries(series: string): string {
  return ABBREVIATIONS[series] ?? series;
}
