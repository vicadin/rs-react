import type { CatalogQuery } from '../types/character.ts';

export const DEFAULT_PAGE = 1;

export function parsePageParam(rawPage: string | null): number {
  if (rawPage === null || !/^\d+$/u.test(rawPage)) {
    return DEFAULT_PAGE;
  }

  const parsed = Number.parseInt(rawPage, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return DEFAULT_PAGE;
  }

  return parsed;
}

export function buildCatalogSearch(page: number, search: string): string {
  const params = new URLSearchParams();
  params.set('page', String(page < 1 ? DEFAULT_PAGE : page));

  const trimmed = search.trim();
  if (trimmed.length > 0) {
    params.set('search', trimmed);
  }

  return `?${params.toString()}`;
}

export function parseCatalogParams(searchParams: URLSearchParams): {
  query: CatalogQuery;
  needsNormalization: boolean;
} {
  const rawPage = searchParams.get('page');
  const page = parsePageParam(rawPage);
  const rawSearch = searchParams.get('search') ?? '';
  const search = rawSearch.trim();

  const expectedSearch = buildCatalogSearch(page, search);
  const current = searchParams.toString();
  const normalizedCurrent = current.length > 0 ? `?${current}` : '';

  return {
    query: { page, search },
    needsNormalization: normalizedCurrent !== expectedSearch,
  };
}

export function parseCharacterId(rawId: string | undefined): number | null {
  if (rawId === undefined || !/^\d+$/u.test(rawId)) {
    return null;
  }

  const parsed = Number.parseInt(rawId, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return null;
  }

  return parsed;
}

export function getPaginationRange(
  currentPage: number,
  totalPages: number,
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    pages.push('ellipsis');
  }

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (end < totalPages - 1) {
    pages.push('ellipsis');
  }

  pages.push(totalPages);
  return pages;
}
