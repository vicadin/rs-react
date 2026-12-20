import { useState } from 'react';
import { Link } from 'react-router';
import type { Character } from '../types/character.ts';

interface CharacterCardProps {
  character: Character;
  currentSearch: string;
  isSelected: boolean;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function CharacterCard({ character, currentSearch, isSelected }: CharacterCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const cardClass = isSelected ? 'character-card character-card--active' : 'character-card';

  return (
    <li>
      <Link
        to={`/characters/${character.id}${currentSearch}`}
        className={cardClass}
        aria-current={isSelected ? 'true' : undefined}
      >
        <div className="character-card-media">
          {imageFailed ? (
            <div className="character-img-fallback" aria-hidden="true">
              {getInitials(character.name)}
            </div>
          ) : (
            <img
              src={character.image}
              alt={character.name}
              className="character-card-img"
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
            />
          )}
        </div>
        <div className="character-card-body">
          <span className="character-card-id tabular-nums">#{character.id}</span>
          <h2 className="character-card-name">{character.name}</h2>
          <div className="character-meta-line">
            <span>{character.status}</span>
            <span aria-hidden="true">·</span>
            <span>{character.species}</span>
          </div>
          <p className="character-origin">{character.origin.name}</p>
        </div>
      </Link>
    </li>
  );
}
