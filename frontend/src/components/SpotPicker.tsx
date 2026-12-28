import { useId, useRef, useState } from 'react';
import type { Shape, WishSpot } from '../../../backend/shared/types';
import { normalizeAngle } from '../../../backend/shared/wish';

const SPOT_TOP = 18;
const SPOT_BOTTOM = 208;
const SPOT_TIERS = [
  { top: 146, bottom: 208, half: 84, fill: '#14513a' },
  { top: 108, bottom: 168, half: 68, fill: '#196246' },
  { top: 74, bottom: 130, half: 52, fill: '#1f7453' },
  { top: 44, bottom: 94, half: 36, fill: '#268560' },
  { top: 18, bottom: 60, half: 22, fill: '#2f966e' },
];

function spotHalfWidth(y: number): number {
  let w = 0;
  for (const tier of SPOT_TIERS) {
    if (y >= tier.top && y <= tier.bottom) {
      w = Math.max(w, tier.half * ((y - tier.top) / (tier.bottom - tier.top)));
    }
  }
  return Math.max(w, 3);
}

function spotToPoint(spot: WishSpot): { x: number; y: number } {
  const t = Math.max(0, Math.min(1, spot.t));
  const y = SPOT_BOTTOM - t * (SPOT_BOTTOM - SPOT_TOP);
  const x = 180 + Math.cos(spot.angle) * spotHalfWidth(y) * 0.86;
  return { x, y };
}

function markerStarPoints(outer = 16, inner = 7): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`);
  }
  return pts.join(' ');
}

export interface SpotPickerProps {
  /** Currently saved spot; null shows the preview position. */
  value: WishSpot | null;
  /** Position shown when value is null (default spread spot). */
  preview: WishSpot;
  onChange: (spot: WishSpot) => void;
  color: string;
  shape: Shape;
  badgeImage?: string | null | undefined;
  idleStatus?: string;
  selectedStatus?: string;
}

/** Draggable tree map for choosing where an ornament hangs. */
export default function SpotPicker({
  value,
  preview,
  onChange,
  color,
  shape,
  badgeImage = null,
  idleStatus = 'Перетащи игрушку в удобное место',
  selectedStatus = 'Место выбрано — можно ещё подвинуть',
}: SpotPickerProps) {
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bgId = `spot-bg-${uid}`;
  const glowId = `spot-glow-${uid}`;

  const moveFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = ((clientX - rect.left) / rect.width) * 360;
    const py = ((clientY - rect.top) / rect.height) * 240;
    const t = Math.max(0, Math.min(1, (SPOT_BOTTOM - py) / (SPOT_BOTTOM - SPOT_TOP)));
    const y = SPOT_BOTTOM - t * (SPOT_BOTTOM - SPOT_TOP);
    const half = spotHalfWidth(y) * 0.86;
    const f = Math.max(-1, Math.min(1, (px - 180) / half));
    // Keep the ornament on the visible front half of the tree.
    const angle = normalizeAngle(Math.PI / 2 - f * Math.PI * 0.46);
    onChange({ t, angle });
  };

  const shown = value ?? preview;
  const marker = spotToPoint(shown);

  return (
    <div className="spot-picker">
      <svg
        ref={svgRef}
        className={`spot-svg ${dragging ? 'is-dragging' : ''}`}
        viewBox="0 0 360 240"
        role="img"
        tabIndex={0}
        aria-label="Выбери место для игрушки на ёлке. Стрелки сдвигают игрушку."
        onKeyDown={(e) => {
          let next: WishSpot | null = null;
          if (e.key === 'ArrowUp') next = { t: Math.min(1, shown.t + 0.04), angle: shown.angle };
          else if (e.key === 'ArrowDown') next = { t: Math.max(0, shown.t - 0.04), angle: shown.angle };
          else if (e.key === 'ArrowLeft') next = { t: shown.t, angle: normalizeAngle(shown.angle + 0.08) };
          else if (e.key === 'ArrowRight') next = { t: shown.t, angle: normalizeAngle(shown.angle - 0.08) };
          if (!next) return;
          e.preventDefault();
          onChange(next);
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* synthetic or cancelled pointer */
          }
          draggingRef.current = true;
          setDragging(true);
          moveFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          moveFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {
            /* pointer capture was not acquired */
          }
          draggingRef.current = false;
          setDragging(false);
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
          setDragging(false);
        }}
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b1730" />
            <stop offset="100%" stopColor="#13213f" />
          </linearGradient>
          <radialGradient id={glowId}>
            <stop offset="0%" stopColor="#ffe3a0" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ffe3a0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="360" height="240" rx="14" fill={`url(#${bgId})`} />
        {[
          [28, 30, 1.4],
          [330, 44, 1.1],
          [306, 190, 1.5],
          [48, 186, 1.2],
          [70, 76, 1],
          [292, 96, 1.1],
          [154, 196, 1.2],
          [210, 88, 1],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#dbe8ff" opacity={0.65} />
        ))}
        <ellipse cx="180" cy="216" rx="95" ry="16" fill="#060c1a" opacity="0.6" />
        <rect x="169" y="198" width="22" height="24" rx="4" fill="#5a351c" />
        <polygon points="180,8 188,42 172,42" fill="#f6c453" />
        <polygon points="180,8 188,42 180,42" fill="#fff2bd" />
        {SPOT_TIERS.map((tier, i) => (
          <polygon
            key={i}
            points={`180,${tier.top} ${180 - tier.half},${tier.bottom} ${180 + tier.half},${tier.bottom}`}
            fill={tier.fill}
            stroke="#0b3224"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        ))}
        {[
          [122, 194, 5],
          [144, 172, 4],
          [228, 186, 5],
          [246, 152, 4],
          [156, 124, 3.5],
          [214, 112, 3.5],
          [164, 78, 3],
          [202, 66, 3],
          [176, 40, 2.5],
          [90, 90, 1.6],
          [66, 126, 1.4],
          [284, 76, 1.6],
          [300, 120, 1.4],
          [40, 152, 1.2],
          [326, 158, 1.2],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#f6c453" opacity={0.85} />
        ))}
        <g transform={`translate(${marker.x} ${marker.y})`} pointerEvents="none">
          <circle r="26" fill={`url(#${glowId})`} />
          <line x1="0" y1="-27" x2="0" y2="-16" stroke="#f6c453" strokeWidth="2" />
          {badgeImage ? (
            <image
              href={badgeImage}
              x="-16"
              y="-16"
              width="32"
              height="32"
              preserveAspectRatio="xMidYMid meet"
            />
          ) : shape === 'star' ? (
            <polygon
              points={markerStarPoints(17, 7.4)}
              fill={color}
              stroke="#fff3c4"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ) : shape === 'crystal' ? (
            <g>
              <polygon
                points="0,-17 11,0 0,17 -11,0"
                fill={color}
                stroke="#fff3c4"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <polygon points="0,-17 11,0 0,0 -11,0" fill="#ffffff" opacity="0.28" />
            </g>
          ) : (
            <g>
              <circle r="13" fill={color} stroke="#fff3c4" strokeWidth="2.2" />
              <ellipse cx="-4" cy="-4" rx="4" ry="2.6" fill="#ffffff" opacity="0.55" />
            </g>
          )}
        </g>
      </svg>
      <div className="spot-meta">
        <span className="spot-status">{value ? selectedStatus : idleStatus}</span>
      </div>
    </div>
  );
}
