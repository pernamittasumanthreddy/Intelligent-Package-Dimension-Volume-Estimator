import { describe, expect, it } from 'vitest';
import { buildCsvDocument, escapeCsvCell } from '../utils/csv';

describe('csv helpers', () => {
  it('escapes quotes, commas, newlines, and spreadsheet formulas', () => {
    expect(escapeCsvCell('Box, "Large"')).toBe('"Box, ""Large"""');
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell(null)).toBe('');
    const csv = buildCsvDocument(['ID', 'Note'], [['PV-1', 'OK'], ['PV-2', 'Line\nTwo']]);
    expect(csv).toBe('ID,Note\r\nPV-1,OK\r\nPV-2,"Line\nTwo"');
  });
});
