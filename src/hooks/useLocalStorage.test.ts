import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage.ts';

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.filter((item): item is string => typeof item === 'string');
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

it('returns the initial value when storage is empty and does not eagerly write', () => {
  const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
  const { result } = renderHook(() => useLocalStorage<string[]>('cities', ['London']));

  expect(result.current[0]).toEqual(['London']);
  expect(setItemSpy).not.toHaveBeenCalled();
});

it('reads existing valid JSON and applies a caller sanitizer on initial mount', () => {
  window.localStorage.setItem('cities', JSON.stringify(['Paris', 42, 'Tokyo']));

  const { result } = renderHook(() => useLocalStorage<string[]>('cities', [], sanitizeStringArray));

  expect(result.current[0]).toEqual(['Paris', 'Tokyo']);
});

it('falls back safely when JSON is malformed, null, or storage reads fail', () => {
  window.localStorage.setItem('broken', '{not-valid-json');
  const broken = renderHook(() => useLocalStorage('broken', 'fallback'));
  expect(broken.result.current[0]).toBe('fallback');

  window.localStorage.setItem('nullish', 'null');
  const nulled = renderHook(() =>
    useLocalStorage<string[]>('nullish', ['default'], (raw) =>
      Array.isArray(raw) ? sanitizeStringArray(raw) : ['default'],
    ),
  );
  expect(nulled.result.current[0]).toEqual(['default']);

  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Storage denied');
  });
  const denied = renderHook(() => useLocalStorage('denied', 123));
  expect(denied.result.current[0]).toBe(123);
});

it('persists direct and functional updates to localStorage and across remounts', () => {
  const firstMount = renderHook(() => useLocalStorage<string[]>('saved', []));

  act(() => {
    firstMount.result.current[1](['Berlin']);
  });
  act(() => {
    firstMount.result.current[1]((prev) => [...prev, 'Oslo']);
  });

  expect(firstMount.result.current[0]).toEqual(['Berlin', 'Oslo']);
  expect(JSON.parse(window.localStorage.getItem('saved') ?? '[]')).toEqual(['Berlin', 'Oslo']);

  firstMount.unmount();

  const secondMount = renderHook(() => useLocalStorage<string[]>('saved', []));
  expect(secondMount.result.current[0]).toEqual(['Berlin', 'Oslo']);
});

it('keeps working when localStorage writes throw and syncs external storage events', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Quota exceeded', 'QuotaExceededError');
  });

  const { result } = renderHook(() => useLocalStorage('quota-key', 'initial'));

  act(() => {
    result.current[1]('updated-in-memory');
  });
  expect(result.current[0]).toBe('updated-in-memory');

  vi.restoreAllMocks();
  window.localStorage.setItem('quota-key', JSON.stringify('from-other-tab'));

  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: 'unrelated-key' }));
  });
  expect(result.current[0]).toBe('updated-in-memory');

  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: 'quota-key' }));
  });
  expect(result.current[0]).toBe('from-other-tab');
});
