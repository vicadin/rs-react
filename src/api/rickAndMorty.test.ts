import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchCharacterById, fetchCharacters, isAbortError } from './rickAndMorty.ts';
import type { Character, CharactersResponse } from '../types/character.ts';

const sampleCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: 'https://rickandmortyapi.com/api/character/1',
  created: '2017-11-04T18:48:46.250Z',
};

const sampleList: CharactersResponse = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [sampleCharacter],
};

function createResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('rickAndMorty API client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches paginated characters and forwards search query', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(createResponse(sampleList));

    const result = await fetchCharacters({ page: 2, search: 'Rick' });

    expect(result).toEqual(sampleList);
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=Rick',
      { signal: undefined },
    );
  });

  it('returns null when character list responds with 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createResponse({ error: 'There is nothing here' }, 404),
    );

    await expect(fetchCharacters({ page: 1, search: 'nonexistent' })).resolves.toBeNull();
  });

  it('throws ApiError when character list responds with server error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createResponse({}, 500));

    await expect(fetchCharacters({ page: 1, search: '' })).rejects.toBeInstanceOf(ApiError);
  });

  it('fetches single character by ID and handles 404/500 errors', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(createResponse(sampleCharacter))
      .mockResolvedValueOnce(createResponse({ error: 'Character not found' }, 404))
      .mockResolvedValueOnce(createResponse({}, 503));

    await expect(fetchCharacterById(1)).resolves.toEqual(sampleCharacter);
    await expect(fetchCharacterById(999)).rejects.toMatchObject({ status: 404 });
    await expect(fetchCharacterById(1)).rejects.toMatchObject({ status: 503 });
  });

  it('detects abort errors cleanly', () => {
    const abortError = new Error('Aborted');
    abortError.name = 'AbortError';

    expect(isAbortError(abortError)).toBe(true);
    expect(isAbortError(new Error('Other'))).toBe(false);
    expect(isAbortError('nope')).toBe(false);
  });
});
