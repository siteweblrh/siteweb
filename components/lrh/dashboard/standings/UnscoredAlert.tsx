import React from 'react';
import Link from 'next/link';
import { LRH, mono, body } from '@/components/lrh/tokens';
import { sideName } from '@/lib/utils/match-side';

export type UnscoredMatch = {
  id: string;
  status: string;
  homeScore: number | null;
  awayScore: number | null;
  homeLabel: string | null;
  awayLabel: string | null;
  competition: { name: string; season: string };
  homeClub: { name: string; shortCode: string | null } | null;
  awayClub: { name: string; shortCode: string | null } | null;
};

/**
 * Matchs avec un score mais sans le statut « Terminé » : invisibles pour le
 * calcul du classement, sans aucune erreur. Réservé aux admins (la requête
 * n'est pas scopée à un club).
 */
export function UnscoredAlert({ matches }: { matches: UnscoredMatch[] }) {
  if (matches.length === 0) return null;
  return (
    <div
      role="status"
      style={{
        background: '#fff',
        border: '1px solid ' + LRH.gold,
        borderLeft: '4px solid ' + LRH.gold,
        borderRadius: 4,
        padding: '12px 16px',
      }}
    >
      <p style={{ ...mono, margin: '0 0 4px', fontSize: 10.5, fontWeight: 800, color: LRH.red, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        Hors classement
      </p>
      <p style={{ ...body, margin: '0 0 6px', fontSize: 13, color: LRH.ink }}>
        {matches.length === 1
          ? "Ce match a un score mais n'est pas marqué « Terminé » : il ne compte pas au classement."
          : `Ces ${matches.length} matchs ont un score mais ne sont pas marqués « Terminé » : ils ne comptent pas au classement.`}
      </p>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {matches.map((m) => (
          <li key={m.id}>
            <Link
              href={`/dashboard/matches/${m.id}`}
              style={{ ...body, display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, minHeight: 44, fontSize: 13, color: LRH.navy }}
            >
              <span style={{ textDecoration: 'underline' }}>
                {sideName({ club: m.homeClub, label: m.homeLabel })} {m.homeScore}–{m.awayScore}{' '}
                {sideName({ club: m.awayClub, label: m.awayLabel })}
              </span>
              <span style={{ ...mono, fontSize: 10.5, color: LRH.mute, letterSpacing: '0.08em' }}>
                {m.competition.name} · {m.competition.season}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
