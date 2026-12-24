import { describe, expect, it } from 'vitest';
import { formatBytes, formatConfidence, formatVolumeLitres, truncateText } from '../utils/formatters';

describe('formatters', () => {
  it('formats byte sizes, confidence scores, volume litres, and truncated text', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatConfidence(0.874)).toBe('87.4%');
    expect(formatConfidence(92.5)).toBe('92.5%');
    expect(formatConfidence(null)).toBe('N/A');
    expect(formatVolumeLitres(12500)).toBe('12.50 L');
    expect(truncateText('PackVision AI Smart Measurement', 15)).toBe('PackVision A...');
  });
});
