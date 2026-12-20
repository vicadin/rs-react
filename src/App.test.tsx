import { App } from './App';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appRoutes } from './router/routes.tsx';
import type { Character, CharactersResponse } from './types/character.ts';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
  });
});

function makeCharacter(overrides: Partial<Character> & { id: number; name: string }): Character {
  return {
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: `https://rickandmortyapi.com/api/character/avatar/${overrides.id}.jpeg`,
    episode: ['https://rickandmortyapi.com/api/episode/1'],
    url: `https://rickandmortyapi.com/api/character/${overrides.id}`,
    created: '2017-11-04T18:48:46.250Z',
    ...overrides,
  };
}

const rick = makeCharacter({ id: 1, name: 'Rick Sanchez', type: 'Scientist' });
const morty = makeCharacter({ id: 2, name: 'Morty Smith' });
const summer = makeCharacter({
  id: 3,
  name: 'Summer Smith',
  gender: 'Female',
  origin: { name: 'Earth (Replacement Dimension)', url: '' },
});

const pageOneResponse: CharactersResponse = {
  info: { count: 40, pages: 2, next: 'page=2', prev: null },
  results: [rick, morty],
};
const pageTwoResponse: CharactersResponse = {
  info: { count: 40, pages: 2, next: null, prev: 'page=1' },
  results: [summer],
};
const searchRickResponse: CharactersResponse = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [rick],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderWithRouter(initialEntries: string[]) {
  const router = createMemoryRouter(appRoutes, { initialEntries });
  render(<RouterProvider router={router} />);
  return router;
}

function routeDefaultResponse(url: URL): Response {
  if (url.pathname === '/api/character') {
    const name = url.searchParams.get('name');
    if (name === 'rick') return jsonResponse(searchRickResponse);
    if (name === 'zzz') return jsonResponse({ error: 'There is nothing here' }, 404);
    return jsonResponse(url.searchParams.get('page') === '2' ? pageTwoResponse : pageOneResponse);
  }
  if (url.pathname === '/api/character/1') return jsonResponse(rick);
  if (url.pathname === '/api/character/2') return jsonResponse(morty);
  if (url.pathname === '/api/character/3') return jsonResponse(summer);
  return jsonResponse({ error: 'Character not found' }, 404);
}

function mockCatalogFetch(customHandler?: (url: URL) => Promise<Response> | Response) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const rawUrl =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(rawUrl);
    return customHandler ? customHandler(url) : routeDefaultResponse(url);
  });
}

describe('Routing and catalog pagination', () => {
  afterEach(() => vi.restoreAllMocks());

  it('redirects / to /characters?page=1 with no character selected', async () => {
    mockCatalogFetch();
    const router = renderWithRouter(['/']);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1');
    expect(
      screen.queryByRole('complementary', { name: 'Character details' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
  });

  it('normalizes missing page query param to ?page=1', async () => {
    mockCatalogFetch();
    const router = renderWithRouter(['/characters']);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1');
  });

  it('paginates the list and keeps URL synchronized', async () => {
    const user = userEvent.setup();
    mockCatalogFetch();
    const router = renderWithRouter(['/characters?page=1']);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Summer Smith')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=2');

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1');

    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(await screen.findByText('Summer Smith')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=2');
  });

  it('navigates to About page and displays vicadin and RS School course link', async () => {
    const user = userEvent.setup();
    mockCatalogFetch();
    const router = renderWithRouter(['/characters?page=1']);

    await user.click(within(screen.getByRole('banner')).getByRole('link', { name: 'About' }));
    expect(router.state.location.pathname).toBe('/about');
    expect(screen.getByRole('heading', { name: 'About Character Catalog' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'vicadin' })).toHaveAttribute(
      'href',
      'https://github.com/vicadin',
    );
    expect(screen.getByRole('link', { name: 'RS School React Course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('renders dedicated 404 page for unknown and over-nested routes', async () => {
    const user = userEvent.setup();
    mockCatalogFetch();
    const router = renderWithRouter(['/unknown/path']);

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Character Catalog' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to catalog' }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1');

    renderWithRouter(['/characters/1/extra']);
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('Master-detail Outlet view', () => {
  afterEach(() => vi.restoreAllMocks());

  it('opens and closes details while preserving page query param', async () => {
    const user = userEvent.setup();
    mockCatalogFetch();
    const router = renderWithRouter(['/characters?page=2']);

    await user.click(await screen.findByRole('link', { name: /Summer Smith/iu }));
    const panel = await screen.findByRole('complementary', { name: 'Character details' });
    expect(router.state.location.pathname).toBe('/characters/3');
    expect(router.state.location.search).toBe('?page=2');
    expect(await within(panel).findByRole('heading', { name: 'Summer Smith' })).toBeInTheDocument();

    await user.click(within(panel).getByRole('link', { name: 'Close character details' }));
    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=2');
    expect(
      screen.queryByRole('complementary', { name: 'Character details' }),
    ).not.toBeInTheDocument();
  });

  it('shows a loading indicator while character details are fetching', async () => {
    let resolveDetail: ((value: Response) => void) | undefined;
    mockCatalogFetch((url) =>
      url.pathname === '/api/character/1'
        ? new Promise<Response>((resolve) => {
            resolveDetail = resolve;
          })
        : jsonResponse(pageOneResponse),
    );

    renderWithRouter(['/characters/1?page=1']);
    const panel = await screen.findByRole('complementary', { name: 'Character details' });
    expect(within(panel).getByText('Loading character details...')).toBeInTheDocument();

    resolveDetail?.(jsonResponse(rick));
    expect(await within(panel).findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(within(panel).getByText('Scientist')).toBeInTheDocument();
  });

  it('handles invalid and nonexistent character IDs gracefully', async () => {
    mockCatalogFetch();
    renderWithRouter(['/characters/invalid?page=1']);
    const invalidPanel = await screen.findByRole('complementary', { name: 'Character details' });
    expect(await within(invalidPanel).findByText(/not valid/iu)).toBeInTheDocument();

    renderWithRouter(['/characters/999999?page=1']);
    await waitFor(() => {
      expect(screen.getByText('Character #999999 was not found.')).toBeInTheDocument();
    });
  });

  it('retries loading character details after a server error', async () => {
    const user = userEvent.setup();
    let shouldFail = true;
    mockCatalogFetch((url) => {
      if (url.pathname === '/api/character/1' && shouldFail) {
        shouldFail = false;
        return jsonResponse({}, 500);
      }
      return routeDefaultResponse(url);
    });

    renderWithRouter(['/characters/1?page=1']);
    const panel = await screen.findByRole('complementary', { name: 'Character details' });
    expect(await within(panel).findByText('Could not load details')).toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: 'Try again' }));
    expect(await within(panel).findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });
});

describe('Search, empty/error states, and image fallbacks', () => {
  afterEach(() => vi.restoreAllMocks());

  it('updates search in URL, resets page to 1, and clears search', async () => {
    const user = userEvent.setup();
    mockCatalogFetch();
    const router = renderWithRouter(['/characters?page=2']);

    expect(await screen.findByText('Summer Smith')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: 'Search characters by name' }), 'rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1&search=rick');

    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    await waitFor(() => expect(router.state.location.search).toBe('?page=1'));
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
  });

  it('renders empty state when search has no results and resets to page 1', async () => {
    const user = userEvent.setup();
    mockCatalogFetch();
    const router = renderWithRouter(['/characters?page=1&search=zzz']);

    expect(await screen.findByText('No characters found')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back to page 1' }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=1');
  });

  it('renders error state and retries when catalog fetch fails', async () => {
    const user = userEvent.setup();
    let shouldFail = true;
    mockCatalogFetch((url) => {
      if (shouldFail) {
        shouldFail = false;
        return jsonResponse({}, 500);
      }
      return routeDefaultResponse(url);
    });

    renderWithRouter(['/characters?page=1']);
    expect(await screen.findByText('Could not load characters')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('renders fallback text when card or detail images fail to load', async () => {
    mockCatalogFetch();
    renderWithRouter(['/characters/1?page=1']);

    fireEvent.error(await screen.findByAltText('Morty Smith'));
    expect(screen.getByText('MS')).toBeInTheDocument();

    const panel = await screen.findByRole('complementary', { name: 'Character details' });
    fireEvent.error(await within(panel).findByAltText('Rick Sanchez'));
    expect(
      within(panel).getByText('Rick Sanchez', { selector: '.character-img-fallback' }),
    ).toBeInTheDocument();
  });
});
