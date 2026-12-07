import React from 'react';
import Link from 'next/link';
import { LRH, mono, body, display, ClubCrest } from '@/components/lrh/tokens';
import { compactClubLabel } from '@/lib/utils/club-label';
import { formatReunionDate } from '@/lib/utils/datetime-reunion';
import type { BracketMatch } from '@/lib/queries/competition';
import { Panel, PanelEmpty } from './Panel';

const PHASE_ORDER = ['R32', 'R16', 'QUARTER', 'SEMI', 'THIRD_PLACE', 'FINAL'] as const;
const PHASE_LABEL: Record<string, string> = {
  R32: '32es de finale',
  R16: '16es de finale',
  QUARTER: 'Quarts de finale',
  SEMI: 'Demi-finales',
  THIRD_PLACE: 'Match pour la 3e place',
  FINAL: 'Finale',
};

/** Phase finale d'une compétition, groupée par tour, du premier à la finale. */
export function FinalsPanel({ matches, userClubId }: { matches: BracketMatch[]; userClubId?: string }) {
  const groups = PHASE_ORDER.map((phase) => ({ phase, items: matches.filter((m) => m.phase === phase) })).filter(
    (g) => g.items.length > 0,
  );

  return (
    <Panel kicker="Phase finale" titleId="panel-finales" accent={LRH.gold}>
      {groups.length === 0 ? (
        <PanelEmpty>Aucun match de phase finale.</PanelEmpty>
      ) : (
        groups.map((g) => (
          <div key={g.phase}>
            <h4
              style={{
                ...mono,
                margin: 0,
                padding: '12px 16px 4px',
                fontSize: 10.5,
                fontWeight: 700,
                color: LRH.red,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              {PHASE_LABEL[g.phase] ?? g.phase}
            </h4>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {g.items.map((m) => (
                <FinalRow key={m.id} m={m} userClubId={userClubId} />
              ))}
            </ul>
          </div>
        ))
      )}
    </Panel>
  );
}

function FinalRow({ m, userClubId }: { m: BracketMatch; userClubId?: string }) {
  const finished = m.status === 'FINISHED' && m.homeScore != null && m.awayScore != null;
  const involved = !!userClubId && (m.homeClub?.id === userClubId || m.awayClub?.id === userClubId);
  const homeWins = finished && m.homeScore! > m.awayScore!;
  const awayWins = finished && m.awayScore! > m.homeScore!;
  const home = compactClubLabel(m.homeClub, m.homeLabel);
  const away = compactClubLabel(m.awayClub, m.awayLabel);

  return (
    <li style={{ borderTop: '1px solid ' + LRH.hair }}>
      <Link
        href={`/dashboard/matches/${m.id}`}
        aria-label={`${home} contre ${away}${finished ? `, ${m.homeScore} à ${m.awayScore}` : ''} : ouvrir la fiche du match`}
        style={{
          ...body,
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: 10,
          minHeight: 48,
          padding: '8px 16px',
          textDecoration: 'none',
          color: LRH.ink,
          background: involved ? 'rgba(243,188,28,0.08)' : 'transparent',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, minWidth: 0, fontWeight: homeWins ? 800 : 600 }}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{home}</span>
          <ClubCrest id={m.homeClub?.shortCode ?? undefined} size={22} noLink />
        </span>
        {finished ? (
          <span style={{ ...display, fontSize: 16, fontWeight: 800, color: LRH.navy, minWidth: 64, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
            <span style={{ color: awayWins ? LRH.mute : LRH.navy }}>{m.homeScore}</span>
            <span style={{ margin: '0 6px', color: LRH.mute }}>–</span>
            <span style={{ color: homeWins ? LRH.mute : LRH.navy }}>{m.awayScore}</span>
          </span>
        ) : (
          <span style={{ ...mono, fontSize: 10.5, fontWeight: 700, color: LRH.mute, letterSpacing: '0.08em', minWidth: 64, textAlign: 'center' }}>
            {m.kickoffAt ? formatReunionDate(m.kickoffAt) : 'Date à fixer'}
          </span>
        )}
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, fontWeight: awayWins ? 800 : 600 }}>
          <ClubCrest id={m.awayClub?.shortCode ?? undefined} size={22} noLink />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{away}</span>
        </span>
      </Link>
    </li>
  );
}
