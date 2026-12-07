import React from 'react';
import { LRH, mono, body, display, ClubCrest } from '@/components/lrh/tokens';
import { compactClubLabel } from '@/lib/utils/club-label';
import type { TopScorer } from '@/lib/queries/scorers';
import { Panel, PanelEmpty } from './Panel';

/**
 * Meilleurs buteurs d'une compétition. Source : les `Goal` rattachés à un
 * joueur du roster (cf. getTopScorersForCompetition) — un but saisi en nom
 * libre n'y figure pas, d'où le rappel en pied de liste.
 */
export function ScorersPanel({ scorers, userClubId }: { scorers: TopScorer[]; userClubId?: string }) {
  return (
    <Panel kicker="Meilleurs buteurs" meta={scorers.length > 0 ? `Top ${scorers.length}` : undefined} titleId="panel-buteurs" accent={LRH.red}>
      {scorers.length === 0 ? (
        <PanelEmpty>Aucun buteur rattaché à un joueur pour cette compétition.</PanelEmpty>
      ) : (
        <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {scorers.map((s, i) => {
            const mine = !!userClubId && s.club?.id === userClubId;
            const top = s.goalsScored === scorers[0].goalsScored;
            const first = i === 0 || scorers[i - 1].goalsScored !== s.goalsScored;
            // Rang « ex aequo » : même nombre de buts = même rang affiché.
            const rank = first ? i + 1 : null;
            return (
              <li
                key={s.id}
                style={{
                  ...body,
                  display: 'grid',
                  gridTemplateColumns: '28px 1fr auto',
                  alignItems: 'center',
                  gap: 10,
                  minHeight: 48,
                  padding: '6px 16px',
                  borderTop: i === 0 ? 'none' : '1px solid ' + LRH.hair,
                  background: mine ? 'rgba(243,188,28,0.08)' : 'transparent',
                }}
              >
                <span style={{ ...display, fontWeight: 800, fontSize: 15, color: rank ? LRH.navy : LRH.mute }}>
                  {rank ?? '='}
                </span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 700, fontSize: 14, color: LRH.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.firstName} {s.lastName}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    {s.club && <ClubCrest id={s.club.shortCode ?? undefined} size={16} noLink />}
                    <span style={{ ...mono, fontSize: 10.5, color: LRH.mute, letterSpacing: '0.06em' }}>
                      {compactClubLabel(s.club, '—')}
                      {s.jerseyNumber != null && ` · #${s.jerseyNumber}`}
                    </span>
                  </span>
                </span>
                <span
                  style={{
                    ...display,
                    minWidth: 34,
                    padding: '3px 8px',
                    textAlign: 'center',
                    fontWeight: 800,
                    fontSize: 15,
                    background: top ? LRH.gold : LRH.navy,
                    color: top ? LRH.navy : '#fff',
                  }}
                >
                  {s.goalsScored}
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <p style={{ ...body, margin: 0, padding: '10px 16px', borderTop: '1px dashed ' + LRH.hairStrong, fontSize: 12, color: LRH.mute }}>
        Un but saisi en nom libre ne compte pas. Pour l'ajouter : créez le joueur dans le roster de son club, puis, sur la fiche du match, supprimez le but et ressaisissez-le en choisissant le joueur.
      </p>
    </Panel>
  );
}
