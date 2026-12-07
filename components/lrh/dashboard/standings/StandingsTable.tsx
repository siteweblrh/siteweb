import React from 'react';
import { LRH, mono, body, display, ClubCrest } from '@/components/lrh/tokens';
import { ResponsiveTableScroll } from '@/components/dashboard/ResponsiveTable';

export type StandingsRow = {
  id: string;
  clubId: string;
  rank: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  club: { shortCode: string | null; name: string };
};

const TH: React.CSSProperties = {
  ...mono,
  padding: '10px 10px',
  fontSize: 10.5,
  fontWeight: 700,
  color: LRH.mute,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  textAlign: 'center',
  whiteSpace: 'nowrap',
};
const TD: React.CSSProperties = { padding: '12px 10px', textAlign: 'center', fontVariantNumeric: 'tabular-nums' };

/**
 * Tableau de classement d'UNE compétition. Leader en pastille or, club de
 * l'utilisateur (manager) surligné, différence de buts signée.
 */
export function StandingsTable({
  rows,
  caption,
  userClubId,
}: {
  rows: StandingsRow[];
  caption: string;
  userClubId?: string;
}) {
  return (
    <ResponsiveTableScroll>
      <table style={{ width: '100%', minWidth: 620, borderCollapse: 'collapse', ...body, fontSize: 14 }}>
        <caption style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {caption}
        </caption>
        <thead>
          <tr style={{ borderBottom: '1px solid ' + LRH.hair }}>
            <th scope="col" style={{ ...TH, width: 48, paddingLeft: 16 }}>
              <abbr title="Position" style={{ textDecoration: 'none' }}>Pos</abbr>
            </th>
            <th scope="col" style={{ ...TH, textAlign: 'left' }}>Club</th>
            <th scope="col" style={TH}><abbr title="Joués" style={{ textDecoration: 'none' }}>J</abbr></th>
            <th scope="col" style={TH}><abbr title="Victoires" style={{ textDecoration: 'none' }}>V</abbr></th>
            <th scope="col" style={TH}><abbr title="Nuls" style={{ textDecoration: 'none' }}>N</abbr></th>
            <th scope="col" style={TH}><abbr title="Défaites" style={{ textDecoration: 'none' }}>D</abbr></th>
            <th scope="col" style={TH}><abbr title="Buts pour" style={{ textDecoration: 'none' }}>BP</abbr></th>
            <th scope="col" style={TH}><abbr title="Buts contre" style={{ textDecoration: 'none' }}>BC</abbr></th>
            <th scope="col" style={TH}><abbr title="Différence de buts" style={{ textDecoration: 'none' }}>Diff</abbr></th>
            <th scope="col" style={{ ...TH, paddingRight: 16, color: LRH.navy }}>Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const leader = s.rank === 1;
            const mine = !!userClubId && s.clubId === userClubId;
            const diff = s.goalsFor - s.goalsAgainst;
            return (
              <tr
                key={s.id}
                style={{
                  borderBottom: '1px solid ' + LRH.hair,
                  background: mine ? 'rgba(243,188,28,0.08)' : 'transparent',
                }}
              >
                <td style={{ ...TD, ...display, paddingLeft: 16, fontWeight: 800, fontSize: 16, color: LRH.navy }}>
                  {s.rank}
                </td>
                <th scope="row" style={{ ...TD, textAlign: 'left', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <ClubCrest id={s.club.shortCode ?? undefined} size={26} noLink />
                    <span style={{ color: LRH.ink }}>{s.club.name}</span>
                  </span>
                </th>
                <td style={TD}>{s.played}</td>
                <td style={TD}>{s.wins}</td>
                <td style={TD}>{s.draws}</td>
                <td style={TD}>{s.losses}</td>
                <td style={TD}>{s.goalsFor}</td>
                <td style={TD}>{s.goalsAgainst}</td>
                <td style={{ ...TD, color: diff > 0 ? '#1d6b3f' : diff < 0 ? LRH.red : LRH.mute, fontWeight: 600 }}>
                  {diff > 0 ? `+${diff}` : diff}
                </td>
                <td style={{ ...TD, paddingRight: 16 }}>
                  <span
                    style={{
                      ...display,
                      display: 'inline-block',
                      minWidth: 36,
                      padding: '3px 8px',
                      fontWeight: 800,
                      fontSize: 15,
                      background: leader ? LRH.gold : LRH.navy,
                      color: leader ? LRH.navy : '#fff',
                    }}
                  >
                    {s.points}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ResponsiveTableScroll>
  );
}
