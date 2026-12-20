import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { ApiError, fetchCharacterById, isAbortError } from '../api/rickAndMorty.ts';
import { LoadingIndicator } from '../components/LoadingIndicator.tsx';
import { StateMessage } from '../components/StateMessage.tsx';
import type { Character } from '../types/character.ts';
import {
  buildCatalogSearch,
  parseCatalogParams,
  parseCharacterId,
} from '../utils/catalogParams.ts';

type DetailResult =
  | { key: string; status: 'not-found'; message: string }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'success'; character: Character };

function useCharacterDetail(characterId: number | null, reloadToken: number) {
  const [result, setResult] = useState<DetailResult | null>(null);
  const requestKey = `${characterId ?? 'invalid'}|${reloadToken}`;

  useEffect(() => {
    if (characterId === null) return;
    const controller = new AbortController();

    fetchCharacterById(characterId, controller.signal)
      .then((character) => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, status: 'success', character });
        }
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 404) {
          setResult({ key: requestKey, status: 'not-found', message: error.message });
          return;
        }
        const message =
          error instanceof Error ? error.message : 'Unable to load character details right now.';
        setResult({ key: requestKey, status: 'error', message });
      });

    return () => controller.abort();
  }, [characterId, requestKey]);

  return result !== null && result.key === requestKey ? result : null;
}

function DetailHeader({ characterId, closeTo }: { characterId: number | null; closeTo: string }) {
  return (
    <div className="detail-panel-header">
      <span className="detail-panel-kicker tabular-nums">
        {characterId !== null ? `Character #${characterId}` : 'Character details'}
      </span>
      <Link to={closeTo} className="detail-close-link" aria-label="Close character details">
        Close
      </Link>
    </div>
  );
}

function DetailFacts({ character }: { character: Character }) {
  return (
    <dl className="detail-facts">
      <div className="detail-fact-row">
        <dt>Status</dt>
        <dd>{character.status}</dd>
      </div>
      <div className="detail-fact-row">
        <dt>Species</dt>
        <dd>{character.species}</dd>
      </div>
      {character.type ? (
        <div className="detail-fact-row">
          <dt>Type</dt>
          <dd>{character.type}</dd>
        </div>
      ) : null}
      <div className="detail-fact-row">
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
      </div>
      <div className="detail-fact-row">
        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>
      </div>
      <div className="detail-fact-row">
        <dt>Location</dt>
        <dd>{character.location.name}</dd>
      </div>
      <div className="detail-fact-row">
        <dt>Episodes</dt>
        <dd className="tabular-nums">{character.episode.length}</dd>
      </div>
    </dl>
  );
}

function DetailContent({
  character,
  imageFailed,
  onImageError,
}: {
  character: Character;
  imageFailed: boolean;
  onImageError: () => void;
}) {
  return (
    <>
      <div className="detail-portrait-wrap">
        {imageFailed ? (
          <div className="character-img-fallback" aria-hidden="true">
            {character.name}
          </div>
        ) : (
          <img
            src={character.image}
            alt={character.name}
            className="detail-portrait"
            referrerPolicy="no-referrer"
            onError={onImageError}
          />
        )}
      </div>
      <div className="detail-body">
        <h2 className="detail-title">{character.name}</h2>
        <DetailFacts character={character} />
      </div>
    </>
  );
}

interface DetailBodyProps {
  characterId: number | null;
  rawId: string | undefined;
  activeState: DetailResult | null;
  imageFailed: boolean;
  onImageError: () => void;
  onRetry: () => void;
}

function CharacterDetailBody(props: DetailBodyProps) {
  const { characterId, rawId, activeState } = props;
  if (characterId === null) {
    const desc = `Character ID "${rawId ?? ''}" is not valid. Choose a character from the catalog list.`;
    return (
      <div className="detail-body">
        <StateMessage title="Character not found" description={desc} />
      </div>
    );
  }
  if (activeState === null) {
    return (
      <div className="detail-body">
        <LoadingIndicator label="Loading character details..." />
      </div>
    );
  }
  if (activeState.status === 'not-found') {
    return (
      <div className="detail-body">
        <StateMessage title="Character not found" description={activeState.message} />
      </div>
    );
  }
  if (activeState.status === 'error') {
    return (
      <div className="detail-body">
        <StateMessage
          tone="error"
          title="Could not load details"
          description={activeState.message}
          actionLabel="Try again"
          onAction={props.onRetry}
        />
      </div>
    );
  }
  return (
    <DetailContent
      character={activeState.character}
      imageFailed={props.imageFailed}
      onImageError={props.onImageError}
    />
  );
}

export function CharacterDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { query } = parseCatalogParams(searchParams);
  const closeTo = `/characters${buildCatalogSearch(query.page, query.search)}`;
  const characterId = parseCharacterId(id);

  const [reloadToken, setReloadToken] = useState(0);
  const [failedImageId, setFailedImageId] = useState<number | null>(null);
  const activeState = useCharacterDetail(characterId, reloadToken);

  return (
    <aside className="detail-panel" aria-label="Character details">
      <DetailHeader characterId={characterId} closeTo={closeTo} />
      <CharacterDetailBody
        characterId={characterId}
        rawId={id}
        activeState={activeState}
        imageFailed={characterId !== null && failedImageId === characterId}
        onImageError={() => setFailedImageId(characterId)}
        onRetry={() => setReloadToken((c) => c + 1)}
      />
    </aside>
  );
}
