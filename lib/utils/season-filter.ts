// Helpers du filtre de saison des écrans d'administration.
//
// Fichier NEUTRE (ni 'use client' ni 'use server') : il est importé à la fois
// par des Server Components (/dashboard/standings, /dashboard/ligue/engagements)
// et par le composant client SeasonFilter. Ces helpers vivaient dans
// SeasonFilter.tsx, marqué 'use client' : côté serveur, un export de module
// client n'est qu'une référence, et l'appeler lève une erreur. En production,
// cela donnait l'écran « ID erreur » (React #441) à chaque ouverture de
// /dashboard/standings.

/** Valeur du filtre quand aucune saison n'est retenue. */
export const ALL_SEASONS = '__all__';

/**
 * Saisons distinctes présentes dans une liste, de la plus récente à la plus
 * ancienne. Déduites des données affichées, jamais d'une liste figée : un
 * écran ne doit proposer que ce qu'il peut réellement montrer.
 */
export function seasonsOf<T>(items: T[], get: (item: T) => string | null | undefined): string[] {
  const set = new Set<string>();
  for (const it of items) {
    const s = get(it);
    if (s) set.add(s);
  }
  return [...set].sort().reverse();
}
