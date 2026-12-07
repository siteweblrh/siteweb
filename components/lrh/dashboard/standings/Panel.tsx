import React from 'react';
import { LRH, mono, body } from '@/components/lrh/tokens';

/**
 * Bloc de l'écran Classements du dashboard : coins à 4px, accent vertical à
 * gauche, kicker mono — la charte éditoriale plutôt que la `Card` arrondie à
 * 16px. Server Component, aucun JS.
 */
export function Panel({
  kicker,
  meta,
  accent = LRH.navy,
  titleId,
  children,
}: {
  kicker: string;
  meta?: React.ReactNode;
  accent?: string;
  /** id du kicker, pour `aria-labelledby` de la section. */
  titleId: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={titleId}
      style={{
        background: '#fff',
        border: '1px solid ' + LRH.hair,
        borderLeft: '4px solid ' + accent,
        borderRadius: 4,
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          padding: '12px 16px',
          borderBottom: '1px dashed ' + LRH.hairStrong,
        }}
      >
        <h3
          id={titleId}
          style={{
            ...mono,
            margin: 0,
            fontSize: 11,
            fontWeight: 800,
            color: LRH.navy,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
          }}
        >
          {kicker}
        </h3>
        {meta && (
          <span style={{ ...mono, fontSize: 10.5, color: LRH.mute, letterSpacing: '0.08em' }}>{meta}</span>
        )}
      </div>
      {children}
    </section>
  );
}

/** Message d'état vide à l'intérieur d'un Panel. */
export function PanelEmpty({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ ...body, margin: 0, padding: '20px 16px', fontSize: 13, color: LRH.mute }}>{children}</p>
  );
}
