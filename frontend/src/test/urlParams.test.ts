import { describe, expect, it } from 'vitest';
import { buildQueryString, parseCsvParam } from '../utils/urlParams';

describe('urlParams', () => {
  it('omits empty query parameters and parses comma-separated lists', () => {
    expect(buildQueryString({ category: 'Medium', empty: '', skip: null, page: 2 })).toBe('?category=Medium&page=2');
    expect(buildQueryString({ a: undefined })).toBe('');
    expect(parseCsvParam('small, medium , , large')).toEqual(['small', 'medium', 'large']);
    expect(parseCsvParam(null)).toEqual([]);
  });
});
