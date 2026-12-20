import { useEffect, useState } from 'react';
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';
import { fetchCharacters, isAbortError } from '../api/rickAndMorty.ts';
import { CharacterCard } from '../components/CharacterCard.tsx';
import { LoadingIndicator } from '../components/LoadingIndicator.tsx';
import { Pagination } from '../components/Pagination.tsx';
import { SearchForm } from '../components/SearchForm.tsx';
import { StateMessage } from '../components/StateMessage.tsx';
import type { CharactersResponse } from '../types/character.ts';
import {
  buildCatalogSearch,
  DEFAULT_PAGE,
  parseCatalogParams,
  parseCharacterId,
} from '../utils/catalogParams.ts';

type CatalogResult =
  | { key: string; status: 'empty' }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'success'; data: CharactersResponse };

function useCharactersQuery(page: number, search: string, enabled: boolean, reloadToken: number) {
  const [result, setResult] = useState<CatalogResult | null>(null);
  const requestKey = `${page}|${search}|${reloadToken}`;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();

    fetchCharacters({ page, search, signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return;
        if (response === null || response.results.length === 0) {
          setResult({ key: requestKey, status: 'empty' });
          return;
        }
        setResult({ key: requestKey, status: 'success', data: response });
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || controller.signal.aborted) return;
        const message =
          error instanceof Error ? error.message : 'An unexpected error occurred while loading.';
        setResult({ key: requestKey, status: 'error', message });
      });

    return () => controller.abort();
  }, [enabled, page, search, requestKey]);

  return result !== null && result.key === requestKey ? result : null;
}

function CatalogHeader({ search, onSubmit }: { search: string; onSubmit: (q: string) => void }) {
  return (
    <div className="catalog-header">
      <div className="catalog-title-group">
        <h1 id="catalog-heading" className="catalog-title">
          Character Catalog
        </h1>
        <p className="catalog-subtitle">
          Browse characters from the Rick and Morty multiverse with URL-synced search and
          pagination.
        </p>
      </div>
      <SearchForm key={search} value={search} onSubmitSearch={onSubmit} />
    </div>
  );
}

function CatalogMetaBar({
  search,
  page,
  totalPages,
  totalCount,
}: {
  search: string;
  page: number;
  totalPages: number;
  totalCount: number;
}) {
  return (
    <div className="catalog-meta-bar tabular-nums">
      <span>{search ? `Showing results for "${search}"` : 'Showing all catalog characters'}</span>
      <span>
        {totalCount} total · Page {page} of {totalPages}
      </span>
    </div>
  );
}

interface CatalogResultsProps {
  activeState: CatalogResult | null;
  page: number;
  search: string;
  currentSearch: string;
  selectedId: number | null;
  onRetry: () => void;
  onReset: () => void;
  onPageChange: (nextPage: number) => void;
}

function CatalogSuccessView(props: {
  data: CharactersResponse;
  page: number;
  currentSearch: string;
  selectedId: number | null;
  onPageChange: (nextPage: number) => void;
}) {
  return (
    <>
      <ul className="character-grid" aria-label="Characters list">
        {props.data.results.map((character) => (
          <CharacterCard
            key={character.id}
            character={character}
            currentSearch={props.currentSearch}
            isSelected={props.selectedId === character.id}
          />
        ))}
      </ul>
      <Pagination
        currentPage={props.page}
        totalPages={props.data.info.pages}
        totalCount={props.data.info.count}
        onPageChange={props.onPageChange}
      />
    </>
  );
}

function CatalogResults(props: CatalogResultsProps) {
  const { activeState, page, search } = props;
  if (activeState === null) return <LoadingIndicator label="Loading characters..." />;
  if (activeState.status === 'error') {
    return (
      <StateMessage
        tone="error"
        title="Could not load characters"
        description={activeState.message}
        actionLabel="Try again"
        onAction={props.onRetry}
      />
    );
  }
  if (activeState.status === 'empty') {
    const desc = search
      ? `No characters matched "${search}" on page ${page}. Try another search term or reset filters.`
      : `Page ${page} does not contain any characters.`;
    return (
      <StateMessage
        title="No characters found"
        description={desc}
        actionLabel="Back to page 1"
        onAction={props.onReset}
      />
    );
  }
  return (
    <CatalogSuccessView
      data={activeState.data}
      page={page}
      currentSearch={props.currentSearch}
      selectedId={props.selectedId}
      onPageChange={props.onPageChange}
    />
  );
}

function CatalogWorkspace(props: CatalogResultsProps & { hasDetail: boolean }) {
  const { hasDetail, ...resultsProps } = props;
  const split = hasDetail ? 'catalog-workspace catalog-workspace--split' : 'catalog-workspace';

  return (
    <div className={split}>
      <div className="catalog-list-section">
        <CatalogResults {...resultsProps} />
      </div>
      <Outlet />
    </div>
  );
}

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const [reloadToken, setReloadToken] = useState(0);

  const { query, needsNormalization } = parseCatalogParams(searchParams);
  const currentSearch = buildCatalogSearch(query.page, query.search);
  const activeState = useCharactersQuery(
    query.page,
    query.search,
    !needsNormalization,
    reloadToken,
  );
  if (needsNormalization) return <Navigate to={`${location.pathname}${currentSearch}`} replace />;

  return (
    <section aria-labelledby="catalog-heading">
      <CatalogHeader
        search={query.search}
        onSubmit={(next) => void navigate(`/characters${buildCatalogSearch(DEFAULT_PAGE, next)}`)}
      />
      {activeState?.status === 'success' ? (
        <CatalogMetaBar
          search={query.search}
          page={query.page}
          totalPages={activeState.data.info.pages}
          totalCount={activeState.data.info.count}
        />
      ) : null}
      <CatalogWorkspace
        hasDetail={params.id !== undefined}
        activeState={activeState}
        page={query.page}
        search={query.search}
        currentSearch={currentSearch}
        selectedId={parseCharacterId(params.id)}
        onRetry={() => setReloadToken((c) => c + 1)}
        onReset={() => void navigate('/characters?page=1')}
        onPageChange={(next) =>
          void navigate(`${location.pathname}${buildCatalogSearch(next, query.search)}`)
        }
      />
    </section>
  );
}
