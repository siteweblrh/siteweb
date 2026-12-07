// Sélection de la compétition affichée sur /dashboard/standings.
//
// Fichier NEUTRE et pur (ni Prisma ni React) : la page serveur l'appelle avec
// les compétitions déjà chargées et les paramètres d'URL, et le test unitaire
// le couvre sans base.
//
// L'écran montre UNE compétition à la fois (refonte du 2026-12-07 : la page
// empilait toutes les compétitions de la saison, classement + phase finale +
// buteurs pour chacune — illisible). L'état vit dans l'URL :
//   ?season=<libellé|__all__>&mode=<GAZON|SALLE>&comp=<id>
// Chaque paramètre absent ou invalide retombe sur un défaut raisonnable, pour
// qu'un lien périmé (compétition d'une autre saison, discipline vide) ouvre
// quand même un écran utile au lieu d'un écran vide.

import { ALL_SEASONS, seasonsOf } from './season-filter';

export type StandingsMode = 'GAZON' | 'SALLE';

export type StandingsCompetition = {
  id: string;
  name: string;
  season: string;
  mode: StandingsMode;
  /** Vrai pour les catégories jeunes : elles passent après les séniors. */
  isYouth: boolean;
  /** Date du dernier match terminé ; null si aucun (exclu en amont). */
  lastPlayedAt: Date | null;
};

export type StandingsView<C extends StandingsCompetition> = {
  seasons: string[];
  season: string;
  modes: { mode: StandingsMode; count: number }[];
  mode: StandingsMode | null;
  /** Compétitions de la discipline retenue, dans l'ordre des onglets. */
  inMode: C[];
  selected: C | null;
};

const MODES: StandingsMode[] = ['GAZON', 'SALLE'];

/**
 * Ordre des onglets : séniors d'abord, puis la compétition jouée le plus
 * récemment — celle qu'on vient consulter après une journée —, puis le nom.
 */
export function compareCompetitions(a: StandingsCompetition, b: StandingsCompetition): number {
  if (a.isYouth !== b.isYouth) return a.isYouth ? 1 : -1;
  const ta = a.lastPlayedAt?.getTime() ?? 0;
  const tb = b.lastPlayedAt?.getTime() ?? 0;
  if (ta !== tb) return tb - ta;
  return a.name.localeCompare(b.name, 'fr');
}

export function selectStandingsView<C extends StandingsCompetition>(input: {
  /** Compétitions ayant au moins un match terminé. */
  competitions: C[];
  activeSeason: string | null;
  seasonParam?: string;
  modeParam?: string;
  compParam?: string;
}): StandingsView<C> {
  const { competitions, activeSeason, seasonParam, modeParam, compParam } = input;

  // Saison : même règle qu'avant la refonte — la saison en cours si elle a des
  // résultats, sinon toutes.
  const seasons = seasonsOf(competitions, (c) => c.season);
  const fallbackSeason = activeSeason && seasons.includes(activeSeason) ? activeSeason : ALL_SEASONS;
  const season =
    seasonParam && (seasonParam === ALL_SEASONS || seasons.includes(seasonParam))
      ? seasonParam
      : fallbackSeason;

  const inSeason = competitions
    .filter((c) => season === ALL_SEASONS || c.season === season)
    .sort(compareCompetitions);

  const modes = MODES.map((mode) => ({
    mode,
    count: inSeason.filter((c) => c.mode === mode).length,
  })).filter((m) => m.count > 0);

  // Discipline : celle demandée si elle a des compétitions ; sinon celle de la
  // compétition demandée ; sinon celle de la compétition la plus récente.
  const requestedComp = compParam ? inSeason.find((c) => c.id === compParam) : undefined;
  const mode: StandingsMode | null =
    modes.find((m) => m.mode === modeParam)?.mode ??
    requestedComp?.mode ??
    inSeason[0]?.mode ??
    null;

  const inMode = inSeason.filter((c) => c.mode === mode);
  const selected =
    (requestedComp && requestedComp.mode === mode ? requestedComp : undefined) ??
    inMode[0] ??
    null;

  return { seasons, season, modes, mode, inMode, selected };
}

/** URL d'un état de l'écran. N'écrit que les paramètres utiles. */
export function standingsHref(params: { season: string; mode?: StandingsMode | null; comp?: string | null }): string {
  const q = new URLSearchParams();
  // La saison est toujours écrite, « toutes » comprise : absente, l'écran
  // retombe sur la saison en cours (cf. SeasonFilterNav).
  q.set('season', params.season);
  if (params.mode) q.set('mode', params.mode);
  if (params.comp) q.set('comp', params.comp);
  const qs = q.toString();
  return qs ? `/dashboard/standings?${qs}` : '/dashboard/standings';
}
