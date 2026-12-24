export const BRAND_HEX = {
  charcoal: '#171A1D',
  ivory: '#F5F2EA',
  industrial: '#F47738',
  muted: '#92979C',
  success: '#1E824C',
  warning: '#C97B18',
  danger: '#B42318',
} as const;

export function getConfidenceColor(score: number): string {
  const normalized = score > 1 ? score / 100 : score;
  if (normalized >= 0.8) return BRAND_HEX.success;
  if (normalized >= 0.55) return BRAND_HEX.warning;
  return BRAND_HEX.danger;
}

export function getCategoryColor(category: string): string {
  switch (category.toLowerCase()) {
    case 'small':
      return '#1E824C';
    case 'medium':
      return '#F47738';
    case 'large':
      return '#171A1D';
    case 'extra large':
      return '#8B2635';
    case 'oversized':
      return '#5F1A24';
    default:
      return BRAND_HEX.muted;
  }
}
