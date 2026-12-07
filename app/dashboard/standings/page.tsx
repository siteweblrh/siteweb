import React from 'react';
import { prisma } from '@/lib/prisma';
import { LRH, body, mono } from '@/components/lrh/tokens';
import { HomeDashboardDesktop } from '@/components/lrh/DashboardDesktop';
import { getDashboardContext } from '@/lib/dashboard/context';
import { getTopScorersForCompetition } from '@/lib/queries/scorers';
import { getBracket, isYouthCategory } from '@/lib/queries/competition';
import { getActiveSeasonLabel } from '@/lib/queries/season';
import { SeasonFilterNav } from '@/components/lrh/dashboard/SeasonFilterNav';
import { selectStandingsView } from '@/lib/utils/standings-view';
import { CompetitionPicker } from '@/components/lrh/dashboard/standings/CompetitionPicker';
import { CompetitionHeading } from '@/components/lrh/dashboard/standings/CompetitionHeading';
import { StandingsTable } from '@/components/lrh/dashboard/standings/StandingsTable';
import { FinalsPanel } from '@/components/lrh/dashboard/standings/FinalsPanel';
import { ScorersPanel } from '@/components/lrh/dashboard/standings/ScorersPanel';
import { UnscoredAlert } from '@/components/lrh/dashboard/standings/UnscoredAlert';
import { Panel, PanelEmpty } from '@/components/lrh/dashboard/standings/Panel';

export const metadata = { title: 'Classements' };

/**
 * Classements du dashboard — UNE compétition à la fois (refonte 2026-12-07).
 *
 * Avant : toutes les compétitions de la saison empilées, chacune avec son
 * classement, sa phase finale et ses buteurs. Illisible, et ~45 requêtes par
 * affichage (5 par compétition pour les buteurs + la phase finale).
 *
 * Coût (règle n°2) — portée : cet écran authentifié seulement. Fréquence :
 * dynamique (`searchParams`), comme tout le dashboard. Requêtes : la liste
 * légère des compétitions, puis classement + buteurs + phase finale de la
 * SEULE compétition affichée — 6 à 8 requêtes, en deux allers-retours.
 * Défaillance : une erreur Neon remonte à `error.tsx`, pas d'écran vide muet.
 */
export default async function StandingsDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string; mode?: string; comp?: string }>;
}) {
  const sp = await searchParams;

  const [ctx, competitions, activeSeason, unscoredButPlayed] = await Promise.all([
    getDashboardContext(),
    prisma.competition.findMany({
      // Seules les compétitions avec au moins un match terminé : un classement
      // à zéro partout ne vaut pas un onglet.
      where: { matches: { some: { status: 'FINISHED' } } },
      select: {
        id: true,
        name: true,
        season: true,
        mode: true,
        category: true,
        format: true,
        _count: { select: { matches: { where: { status: 'FINISHED' } } } },
        matches: {
          where: { status: 'FINISHED' },
          orderBy: { kickoffAt: 'desc' },
          take: 1,
          select: { kickoffAt: true },
        },
      },
    }),
    getActiveSeasonLabel(),
    // Matchs avec score mais sans statut FINISHED : invisibles pour
    // recomputeStandings(), sans erreur. Cf. feedback_score_sans_statut_finished.
    prisma.match.findMany({
      where: { status: { not: 'FINISHED' }, homeScore: { not: null }, awayScore: { not: null } },
      select: {
        id: true,
        status: true,
        homeScore: true,
        awayScore: true,
        homeLabel: true,
        awayLabel: true,
        competition: { select: { name: true, season: true } },
        homeClub: { select: { name: true, shortCode: true } },
        awayClub: { select: { name: true, shortCode: true } },
      },
      orderBy: { kickoffAt: 'asc' },
      take: 20,
    }),
  ]);
  const { club, isAdmin, sidebarProps } = ctx;

  const view = selectStandingsView({
    competitions: competitions.map((c) => ({
      ...c,
      isYouth: isYouthCategory(c.category),
      lastPlayedAt: c.matches[0]?.kickoffAt ?? null,
    })),
    activeSeason,
    seasonParam: sp.season,
    modeParam: sp.mode,
    compParam: sp.comp,
  });
  const selected = view.selected;

  const [standings, scorers, bracket] = selected
    ? await Promise.all([
        selected.format === 'CUP'
          ? Promise.resolve([])
          : prisma.standing.findMany({
              where: { competitionId: selected.id },
              orderBy: { rank: 'asc' },
              select: {
                id: true,
                clubId: true,
                rank: true,
                played: true,
                wins: true,
                draws: true,
                losses: true,
                goalsFor: true,
                goalsAgainst: true,
                points: true,
                club: { select: { shortCode: true, name: true } },
              },
            }),
        getTopScorersForCompetition(selected.id, 10),
        selected.format === 'CHAMPIONSHIP' ? Promise.resolve([]) : getBracket(selected.id),
      ])
    : [[], [], []];

  return (
    <div style={{ display: 'flex', height: '100vh', background: LRH.paper }}>
      <HomeDashboardDesktop {...sidebarProps} activeTab="standings">
        <div style={{ padding: 'clamp(16px, 3vw, 32px)', display: 'flex', flexDirection: 'column', gap: 'clamp(18px, 2.5vw, 28px)', maxWidth: 1280 }}>
          {isAdmin && <UnscoredAlert matches={unscoredButPlayed} />}

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
            <p style={{ ...mono, margin: 0, fontSize: 11, color: LRH.red, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 700 }}>
              Compétitions avec au moins un match joué
            </p>
            <SeasonFilterNav seasons={view.seasons} value={view.season} />
          </div>

          {selected ? (
            <>
              <CompetitionPicker
                season={view.season}
                modes={view.modes}
                mode={view.mode}
                competitions={view.inMode}
                selectedId={selected.id}
              />

              <div style={{ borderTop: '1px dashed ' + LRH.hairStrong }} />

              <CompetitionHeading
                name={selected.name}
                season={selected.season}
                mode={selected.mode}
                format={selected.format}
                category={selected.category}
                finishedCount={selected._count.matches}
              />

              {selected.format !== 'CUP' && (
                <Panel kicker="Classement" meta={`${standings.length} équipes`} titleId="panel-classement">
                  {standings.length > 0 ? (
                    <StandingsTable rows={standings} caption={`Classement — ${selected.name}`} userClubId={club?.id} />
                  ) : (
                    <PanelEmpty>Classement pas encore calculé pour cette compétition.</PanelEmpty>
                  )}
                </Panel>
              )}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
                  gap: 'clamp(16px, 2vw, 24px)',
                  alignItems: 'start',
                }}
              >
                {selected.format !== 'CHAMPIONSHIP' && <FinalsPanel matches={bracket} userClubId={club?.id} />}
                <ScorersPanel scorers={scorers} userClubId={club?.id} />
              </div>
            </>
          ) : (
            <div style={{ padding: 48, textAlign: 'center', border: '2px dashed ' + LRH.hairStrong, background: '#fff', borderRadius: 4 }}>
              <p style={{ ...body, margin: 0, fontSize: 15, fontWeight: 700, color: LRH.navy }}>Aucune compétition commencée</p>
              <p style={{ ...body, margin: '6px 0 0', fontSize: 13, color: LRH.mute }}>
                Les classements apparaîtront ici dès qu&apos;un match aura été joué.
              </p>
            </div>
          )}
        </div>
      </HomeDashboardDesktop>
    </div>
  );
}
