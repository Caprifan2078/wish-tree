import type { CSSProperties } from 'react';
import { badgeInfo, type PublicWish } from '../../../../backend/shared/types';

export const STAR_POINTS =
  '24,3.5 29.4,16.9 43.8,17.8 32.7,27.2 36.4,41.2 24,33.4 11.6,41.2 15.3,27.2 4.2,17.8 18.6,16.9';

export function OrnamentVisual({ wish, large = false }: { wish: PublicWish; large?: boolean }) {
  const badge = badgeInfo(wish.badge);
  const style = { '--c': wish.color } as CSSProperties;
  if (badge.image) {
    return (
      <span
        className={`flat-badge-visual is-${badge.kind} ${large ? 'large' : ''}`}
        style={style}
        data-badge={wish.badge}
      >
        <img src={badge.image} alt={badge.label} loading="lazy" />
      </span>
    );
  }
  if (wish.shape === 'star') {
    return (
      <svg
        className={`flat-star-visual ${large ? 'large' : ''}`}
        viewBox="0 0 48 48"
        style={{ ...style, filter: `drop-shadow(0 0 7px ${wish.color})` }}
        aria-hidden="true"
      >
        <polygon points={STAR_POINTS} fill={wish.color} stroke="rgba(255,255,255,.5)" strokeWidth="1" />
      </svg>
    );
  }
  if (wish.shape === 'crystal') {
    return (
      <span
        className={`flat-crystal-visual ${large ? 'large' : ''}`}
        style={{
          background: `linear-gradient(135deg, rgba(255,255,255,.85) 0%, ${wish.color} 42%, rgba(0,0,0,.55) 100%)`,
          boxShadow: `0 0 12px ${wish.color}, inset -3px -4px 7px rgba(0,0,0,.35)`,
        }}
        aria-hidden="true"
      />
    );
  }
  return (
    <span
      className={`flat-ball-visual ${large ? 'large' : ''}`}
      style={{
        background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,.9) 0%, ${wish.color} 38%, rgba(0,0,0,.55) 100%)`,
        boxShadow: `0 0 12px ${wish.color}, inset -4px -5px 8px rgba(0,0,0,.35)`,
      }}
      aria-hidden="true"
    />
  );
}
