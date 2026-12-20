import { describe, expect, it } from 'vitest';
import {
  buildCatalogSearch,
  getPaginationRange,
  parseCatalogParams,
  parseCharacterId,
  parsePageParam,
} from './catalogParams.ts';

describe('catalogParams utilities', () => {
  it('parses valid positive integer page params and falls back to 1', () => {
    expect(parsePageParam(null)).toBe(1);
    expect(parsePageParam('')).toBe(1);
    expect(parsePageParam('0')).toBe(1);
    expect(parsePageParam('-3')).toBe(1);
    expect(parsePageParam('abc')).toBe(1);
    expect(parsePageParam('2')).toBe(2);
    expect(parsePageParam('42')).toBe(42);
  });

  it('normalizes missing or uncanonical catalog search params', () => {
    const empty = parseCatalogParams(new URLSearchParams());
    expect(empty.query).toEqual({ page: 1, search: '' });
    expect(empty.needsNormalization).toBe(true);

    const messy = parseCatalogParams(new URLSearchParams('page=0&search=%20Rick%20'));
    expect(messy.query).toEqual({ page: 1, search: 'Rick' });
    expect(messy.needsNormalization).toBe(true);

    const clean = parseCatalogParams(new URLSearchParams('page=2&search=Rick'));
    expect(clean.query).toEqual({ page: 2, search: 'Rick' });
    expect(clean.needsNormalization).toBe(false);
  });

  it('builds canonical catalog search strings', () => {
    expect(buildCatalogSearch(1, '')).toBe('?page=1');
    expect(buildCatalogSearch(0, '   ')).toBe('?page=1');
    expect(buildCatalogSearch(3, ' Morty ')).toBe('?page=3&search=Morty');
  });

  it('parses valid character IDs and rejects invalid ones', () => {
    expect(parseCharacterId(undefined)).toBeNull();
    expect(parseCharacterId('0')).toBeNull();
    expect(parseCharacterId('-5')).toBeNull();
    expect(parseCharacterId('rick')).toBeNull();
    expect(parseCharacterId('12abc')).toBeNull();
    expect(parseCharacterId('1')).toBe(1);
    expect(parseCharacterId('108')).toBe(108);
  });

  it('computes pagination ranges with ellipses for large page counts', () => {
    expect(getPaginationRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPaginationRange(1, 10)).toEqual([1, 2, 'ellipsis', 10]);
    expect(getPaginationRange(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
    expect(getPaginationRange(10, 10)).toEqual([1, 'ellipsis', 9, 10]);
  });
});
