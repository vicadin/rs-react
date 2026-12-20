import type { Character, CharactersResponse } from '../types/character.ts';

const API_BASE_URL = 'https://rickandmortyapi.com/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

export interface FetchCharactersOptions {
  page: number;
  search: string;
  signal?: AbortSignal;
}

export async function fetchCharacters({
  page,
  search,
  signal,
}: FetchCharactersOptions): Promise<CharactersResponse | null> {
  const params = new URLSearchParams();
  params.set('page', String(page));

  const trimmedSearch = search.trim();
  if (trimmedSearch.length > 0) {
    params.set('name', trimmedSearch);
  }

  const response = await fetch(`${API_BASE_URL}/character?${params.toString()}`, { signal });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new ApiError(`Failed to load characters (HTTP ${response.status}).`, response.status);
  }

  const data: unknown = await response.json();
  return data as CharactersResponse;
}

export async function fetchCharacterById(id: number, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_BASE_URL}/character/${id}`, { signal });

  if (response.status === 404) {
    throw new ApiError(`Character #${id} was not found.`, 404);
  }

  if (!response.ok) {
    throw new ApiError(
      `Failed to load character details (HTTP ${response.status}).`,
      response.status,
    );
  }

  const data: unknown = await response.json();
  return data as Character;
}
