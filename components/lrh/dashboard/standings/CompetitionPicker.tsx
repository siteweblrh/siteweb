import React from 'react';
import Link from 'next/link';
import { LRH, mono, body } from '@/components/lrh/tokens';
import { ALL_SEASONS } from '@/lib/utils/season-filter';
import { standingsHref, type StandingsMode, type StandingsCompetition } from '@/lib/utils/standings-view';

const MODE_LABEL: Record<StandingsMode, string> = { GAZON: 'Gazon', SALLE: 'Salle' };

/**
 * Choix de la discipline puis de la compétition. De simples liens : l'état vit
 * dans l'URL, la page serveur ne charge que la compétition retenue, et ce
 * module n'ajoute aucun JS client.
 */
export function CompetitionPicker({
  season,
  modes,
  mode,
  competitions,
  selectedId,
}: {
  season: string;
  modes: { mode: StandingsMode; count: number }[];
  mode: StandingsMode | null;
  competitions: StandingsCompetition[];
  selectedId: string | null;
}) {
  // Sur « toutes les saisons », deux compétitions peuvent porter le même nom :
  // la saison s'ajoute alors à l'onglet.
  const showSeason = season === ALL_SEASONS;

  return (
    <nav aria-label="Choix de la compétition" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {modes.length > 1 && (
        <ul style={{ display: 'flex', gap: 0, margin: 0, padding: 0, listStyle: 'none', width: 'fit-content', border: '1px solid ' + LRH.navy, borderRadius: 4, overflow: 'hidden' }}>
          {modes.map((m) => {
            const active = m.mode === mode;
            return (
              <li key={m.mode}>
                <Link
                  href={standingsHref({ season, mode: m.mode })}
                  aria-current={active ? 'page' : undefined}
                  style={{
                    ...mono,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    minHeight: 44,
                    padding: '0 18px',
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                    background: active ? LRH.navy : '#fff',
                    color: active ? '#fff' : LRH.navy,
                  }}
                >
                  {MODE_LABEL[m.mode]}
                  <span style={{ fontSize: 10.5, color: active ? LRH.gold : LRH.mute }}>{m.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
        {competitions.map((c) => {
          const active = c.id === selectedId;
          return (
            <li key={c.id}>
              <Link
                href={standingsHref({ season, mode: c.mode, comp: c.id })}
                aria-current={active ? 'page' : undefined}
                style={{
                  ...body,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  minHeight: 44,
                  padding: '0 14px',
                  fontSize: 13,
                  fontWeight: active ? 700 : 600,
                  textDecoration: 'none',
                  borderRadius: 4,
                  border: '1px solid ' + (active ? LRH.navy : LRH.hairStrong),
                  borderLeft: '4px solid ' + (active ? LRH.gold : c.isYouth ? LRH.hairStrong : LRH.navy),
                  background: active ? LRH.navy : '#fff',
                  color: active ? '#fff' : LRH.ink,
                }}
              >
                {c.name}
                {showSeason && (
                  <span style={{ ...mono, fontSize: 10.5, color: active ? LRH.gold : LRH.mute }}>{c.season}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
