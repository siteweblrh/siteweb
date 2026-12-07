import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectStandingsView, standingsHref, type StandingsCompetition } from './standings-view';
import { ALL_SEASONS } from './season-filter';

const d = (s: string) => new Date(s + 'T10:00:00Z');
const comp = (id: string, over: Partial<StandingsCompetition> = {}): StandingsCompetition => ({
  id,
  name: id,
  season: '2026-2027',
  mode: 'SALLE',
  isYouth: false,
  lastPlayedAt: d('2026-11-01'),
  ...over,
});

const COMPS = [
  comp('u11-salle', { isYouth: true, lastPlayedAt: d('2026-12-01') }),
  comp('champ-salle', { lastPlayedAt: d('2026-11-08') }),
  comp('coupe-salle', { lastPlayedAt: d('2026-11-22') }),
  comp('champ-gazon', { mode: 'GAZON', lastPlayedAt: d('2026-12-05') }),
  comp('champ-gazon-old', { mode: 'GAZON', season: '2025-2026', lastPlayedAt: d('2026-03-01') }),
];

test('défaut : saison en cours, compétition sénior la plus récente', () => {
  const v = selectStandingsView({ competitions: COMPS, activeSeason: '2026-2027' });
  assert.equal(v.season, '2026-2027');
  assert.equal(v.mode, 'GAZON');
  assert.equal(v.selected?.id, 'champ-gazon');
  assert.deepEqual(v.modes, [{ mode: 'GAZON', count: 1 }, { mode: 'SALLE', count: 3 }]);
});

test('onglets : séniors avant jeunes, puis le plus récent', () => {
  const v = selectStandingsView({ competitions: COMPS, activeSeason: '2026-2027', modeParam: 'SALLE' });
  assert.deepEqual(v.inMode.map((c) => c.id), ['coupe-salle', 'champ-salle', 'u11-salle']);
  assert.equal(v.selected?.id, 'coupe-salle');
});

test('la compétition demandée impose sa discipline', () => {
  const v = selectStandingsView({ competitions: COMPS, activeSeason: '2026-2027', compParam: 'u11-salle' });
  assert.equal(v.mode, 'SALLE');
  assert.equal(v.selected?.id, 'u11-salle');
});

test("compétition d'une autre saison : repli sur la première de la discipline", () => {
  const v = selectStandingsView({
    competitions: COMPS,
    activeSeason: '2026-2027',
    modeParam: 'GAZON',
    compParam: 'champ-gazon-old',
  });
  assert.equal(v.selected?.id, 'champ-gazon');
});

test('« toutes les saisons » reste atteignable même avec une saison en cours', () => {
  const v = selectStandingsView({ competitions: COMPS, activeSeason: '2026-2027', seasonParam: ALL_SEASONS, modeParam: 'GAZON' });
  assert.equal(v.season, ALL_SEASONS);
  assert.deepEqual(v.inMode.map((c) => c.id), ['champ-gazon', 'champ-gazon-old']);
});

test('paramètres invalides : défauts, et aucun résultat = écran vide propre', () => {
  const v = selectStandingsView({ competitions: COMPS, activeSeason: null, seasonParam: '1999', modeParam: 'GLACE' });
  assert.equal(v.season, ALL_SEASONS);
  assert.equal(v.selected?.id, 'champ-gazon');

  const empty = selectStandingsView({ competitions: [], activeSeason: '2026-2027' });
  assert.equal(empty.selected, null);
  assert.equal(empty.mode, null);
  assert.deepEqual(empty.modes, []);
});

test('standingsHref écrit la saison, même « toutes »', () => {
  assert.equal(standingsHref({ season: ALL_SEASONS }), '/dashboard/standings?season=__all__');
  assert.equal(
    standingsHref({ season: '2026-2027', mode: 'SALLE', comp: 'x' }),
    '/dashboard/standings?season=2026-2027&mode=SALLE&comp=x',
  );
});
