import { describe, expect, it } from 'vitest';
import { readStoredJson, removeStoredKey, writeStoredJson } from '../utils/storage';

describe('storage helpers', () => {
  it('reads, writes, removes, and falls back safely on malformed JSON', () => {
    expect(writeStoredJson('pv_test_prefs', { unit: 'in' })).toBe(true);
    expect(readStoredJson('pv_test_prefs', { unit: 'cm' })).toEqual({ unit: 'in' });
    window.localStorage.setItem('pv_test_bad', '{broken');
    expect(readStoredJson('pv_test_bad', { ok: false })).toEqual({ ok: false });
    removeStoredKey('pv_test_prefs');
    removeStoredKey('pv_test_bad');
    expect(readStoredJson('pv_test_prefs', null)).toBeNull();
  });
});
