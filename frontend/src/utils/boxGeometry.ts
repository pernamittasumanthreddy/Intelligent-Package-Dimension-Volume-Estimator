export interface BoxDimensions {
  length: number;
  width: number;
  height: number;
}

export function normalizeBoxScale(dims: BoxDimensions, targetMax = 2.4): BoxDimensions {
  const safeL = Math.max(0.01, dims.length);
  const safeW = Math.max(0.01, dims.width);
  const safeH = Math.max(0.01, dims.height);
  const maxDim = Math.max(safeL, safeW, safeH);
  const factor = targetMax / maxDim;
  return {
    length: Number((safeL * factor).toFixed(4)),
    width: Number((safeW * factor).toFixed(4)),
    height: Number((safeH * factor).toFixed(4)),
  };
}

export function computeSurfaceAreaCm2(dims: BoxDimensions): number {
  const { length, width, height } = dims;
  return Number((2 * (length * width + length * height + width * height)).toFixed(2));
}

export function computeSpaceDiagonalCm(dims: BoxDimensions): number {
  const { length, width, height } = dims;
  return Number(Math.sqrt(length * length + width * width + height * height).toFixed(2));
}
