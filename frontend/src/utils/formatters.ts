export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(idx === 0 ? 0 : Math.max(0, decimals))} ${units[idx]}`;
}

export function formatConfidence(score: number | null | undefined): string {
  if (score === null || score === undefined || !Number.isFinite(score)) return 'N/A';
  const pct = score <= 1 ? score * 100 : score;
  return `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`;
}

export function formatVolumeLitres(volumeCm3: number | null | undefined): string {
  if (volumeCm3 === null || volumeCm3 === undefined || !Number.isFinite(volumeCm3)) return 'N/A';
  return `${(volumeCm3 / 1000).toFixed(2)} L`;
}

export function truncateText(text: string, maxLength = 60): string {
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;
  if (maxLength <= 3) return clean.slice(0, maxLength);
  return `${clean.slice(0, maxLength - 3).trimEnd()}...`;
}
