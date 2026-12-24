export interface PackageMetric {
  length: number;
  width: number;
  height: number;
  volumeCm3: number;
}

export interface ComparisonDelta {
  lengthDiff: number;
  widthDiff: number;
  heightDiff: number;
  volumeDiffCm3: number;
  volumePctChange: number | null;
}

export function comparePackageMetrics(baseline: PackageMetric, candidate: PackageMetric): ComparisonDelta {
  const lengthDiff = Number((candidate.length - baseline.length).toFixed(2));
  const widthDiff = Number((candidate.width - baseline.width).toFixed(2));
  const heightDiff = Number((candidate.height - baseline.height).toFixed(2));
  const volumeDiffCm3 = Number((candidate.volumeCm3 - baseline.volumeCm3).toFixed(2));
  const volumePctChange =
    baseline.volumeCm3 > 0
      ? Number((((candidate.volumeCm3 - baseline.volumeCm3) / baseline.volumeCm3) * 100).toFixed(1))
      : null;
  return { lengthDiff, widthDiff, heightDiff, volumeDiffCm3, volumePctChange };
}
