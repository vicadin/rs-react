import type { Page, Route } from '@playwright/test';

export interface MockCharacter {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  origin: { name: string; url: string };
  location: { name: string; url: string };
  image: string;
  episode: string[];
  url: string;
  created: string;
}

const makeMockCharacter = (id: number, name: string, origin = 'Earth (C-137)'): MockCharacter => ({
  id,
  name,
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: origin, url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: `https://rickandmortyapi.com/api/character/${id}`,
  created: '2017-11-04T18:48:46.250Z',
});

export const MOCK_PAGE_1: MockCharacter[] = [
  makeMockCharacter(1, 'Rick Sanchez'),
  makeMockCharacter(2, 'Morty Smith'),
];

export const MOCK_PAGE_2: MockCharacter[] = [
  makeMockCharacter(3, 'Summer Smith', 'Earth (Replacement Dimension)'),
  makeMockCharacter(4, 'Beth Smith', 'Earth (Replacement Dimension)'),
];

const ALL_MOCK_CHARACTERS = [...MOCK_PAGE_1, ...MOCK_PAGE_2];

function fulfillJson(route: Route, body: unknown, status = 200): Promise<void> {
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

async function handleDetailRoute(route: Route, idText: string, delayMs: number): Promise<void> {
  if (delayMs > 0) {
    await new Promise((resolve) => {
      setTimeout(resolve, delayMs);
    });
  }
  const found = ALL_MOCK_CHARACTERS.find((c) => c.id === Number.parseInt(idText, 10));
  if (!found) {
    await fulfillJson(route, { error: 'Character not found' }, 404);
    return;
  }
  await fulfillJson(route, found);
}

async function handleListRoute(route: Route, url: URL): Promise<void> {
  const pageParam = url.searchParams.get('page') ?? '1';
  const nameParam = (url.searchParams.get('name') ?? '').trim().toLowerCase();

  if (nameParam.length > 0) {
    const filtered = ALL_MOCK_CHARACTERS.filter((c) => c.name.toLowerCase().includes(nameParam));
    if (filtered.length === 0) {
      await fulfillJson(route, { error: 'There is nothing here' }, 404);
      return;
    }
    await fulfillJson(route, {
      info: { count: filtered.length, pages: 1, next: null, prev: null },
      results: filtered,
    });
    return;
  }

  const results = pageParam === '2' ? MOCK_PAGE_2 : MOCK_PAGE_1;
  await fulfillJson(route, {
    info: {
      count: ALL_MOCK_CHARACTERS.length,
      pages: 2,
      next: pageParam === '2' ? null : 'https://rickandmortyapi.com/api/character?page=2',
      prev: pageParam === '2' ? 'https://rickandmortyapi.com/api/character?page=1' : null,
    },
    results,
  });
}

export async function mockRickAndMortyApi(page: Page, detailDelayMs = 0): Promise<void> {
  await page.route('https://rickandmortyapi.com/api/character**', async (route) => {
    const url = new URL(route.request().url());
    const detailMatch = /^\/api\/character\/(\d+)$/u.exec(url.pathname);
    if (detailMatch?.[1]) {
      await handleDetailRoute(route, detailMatch[1], detailDelayMs);
      return;
    }
    await handleListRoute(route, url);
  });

  await page.route('https://rickandmortyapi.com/api/character/avatar/**', async (route) => {
    await route.abort();
  });
}
