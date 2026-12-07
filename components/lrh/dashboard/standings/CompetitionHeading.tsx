import React from 'react';
import { LRH, mono, display } from '@/components/lrh/tokens';

const FORMAT_LABEL: Record<string, string> = {
  CHAMPIONSHIP: 'Championnat',
  CHAMPIONSHIP_PLAYOFFS: 'Championnat + phase finale',
  CUP: 'Coupe',
};

/** Titre de la compétition affichée, avec ses repères en une ligne. */
export function CompetitionHeading({
  name,
  season,
  mode,
  format,
  category,
  finishedCount,
}: {
  name: string;
  season: string;
  mode: 'GAZON' | 'SALLE';
  format: string;
  category: string;
  finishedCount: number;
}) {
  const facts = [
    season.replace(/-/g, '–'),
    mode === 'GAZON' ? 'Gazon' : 'Salle',
    FORMAT_LABEL[format] ?? format,
    category,
    `${finishedCount} match${finishedCount > 1 ? 's' : ''} joué${finishedCount > 1 ? 's' : ''}`,
  ];
  return (
    <header style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <h2
        style={{
          ...display,
          margin: 0,
          fontWeight: 800,
          fontSize: 'clamp(24px, 3.6vw, 36px)',
          letterSpacing: '-0.03em',
          lineHeight: 0.95,
          color: LRH.navy,
        }}
      >
        {name}
      </h2>
      <p style={{ ...mono, margin: 0, fontSize: 11, color: LRH.mute, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
        {facts.join(' · ')}
      </p>
    </header>
  );
}
