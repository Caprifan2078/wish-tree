import { memo } from 'react';
import type { Shape } from '../../../../backend/shared/types';
import { MAP_HEIGHT, MAP_WIDTH, TREE_CENTER, TREE_TIERS, type MapPoint } from './treeMap';

const STARS = [
  [28, 30, 1.4], [330, 44, 1.1], [306, 190, 1.5], [48, 186, 1.2],
  [70, 76, 1], [292, 96, 1.1], [154, 196, 1.2], [210, 88, 1],
] as const;

const BRANCH_RADII = [1.025, 0.99, 1.015, 0.985, 1.03, 1.005, 0.995] as const;
const BRANCH_STEP = 2 * Math.PI / BRANCH_RADII.length;

const MARKER_STAR = Array.from({ length: 10 }, (_, index) => {
  const radius = index % 2 === 0 ? 17 : 7.4;
  const angle = -Math.PI / 2 + (index * Math.PI) / 5;
  return `${(Math.cos(angle) * radius).toFixed(2)},${(Math.sin(angle) * radius).toFixed(2)}`;
}).join(' ');

export const SpotTreeArt = memo(function SpotTreeArt({ bgId }: { bgId: string }) {
  return (
    <g pointerEvents="none">
      <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} rx="14" fill={`url(#${bgId})`} />
      {STARS.map(([x, y, radius]) => (
        <circle key={x} cx={x} cy={y} r={radius} fill="#dbe8ff" opacity="0.65" />
      ))}
      <ellipse cx="180" cy="216" rx="95" ry="16" fill="#060c1a" opacity="0.6" />
      <rect x="169" y="198" width="22" height="24" rx="4" fill="#5a351c" />
    </g>
  );
});

function branchFaces(tier: (typeof TREE_TIERS)[number], viewAngle: number, phase: number) {
  const rim = BRANCH_RADII.map((radius, index) => {
    const offset = viewAngle - phase - index * BRANCH_STEP;
    const depth = Math.cos(offset) * radius;
    return {
      x: TREE_CENTER + Math.sin(offset) * tier.half * radius,
      y: tier.bottom + depth * tier.half * 0.085,
      depth,
    };
  });

  // Draw the far facets first. The same turn angle controls the crown and the ornaments.
  return rim.map((edge, index) => {
    const next = rim[(index + 1) % rim.length]!;
    const faceAngle = viewAngle - phase - (index + 0.5) * BRANCH_STEP;
    const light = Math.cos(faceAngle + Math.PI / 4) * 35 + (index % 3 - 1) * 6;
    const tint = light > 0 ? '#91d7ad' : '#03191c';
    return {
      index,
      depth: (edge.depth + next.depth) / 2,
      points: `${TREE_CENTER},${tier.top} ${edge.x},${edge.y} ${next.x},${next.y}`,
      fill: `color-mix(in srgb, ${tier.fill}, ${tint} ${Math.abs(light)}%)`,
    };
  }).sort((a, b) => a.depth - b.depth);
}

export const SpotTreeCrown = memo(function SpotTreeCrown({ viewAngle }: { viewAngle: number }) {
  const topperWidth = Math.max(0.24, Math.abs(Math.sin(viewAngle)));
  return (
    <g className="spot-crown" pointerEvents="none">
      <g transform={`translate(${TREE_CENTER} 0) scale(${topperWidth} 1)`}>
        <polygon points="0,8 8,42 -8,42" fill="#f6c453" />
        <polygon points="0,8 8,42 0,42" fill="#fff2bd" />
      </g>
      {TREE_TIERS.map((tier, tierIndex) => (
        <g key={tier.top} stroke="#0b3224" strokeWidth="0.85" strokeLinejoin="round">
          {branchFaces(tier, viewAngle, tierIndex * 0.31).map((face) => (
            <polygon key={face.index} points={face.points} fill={face.fill} />
          ))}
        </g>
      ))}
    </g>
  );
});

export function SpotTreeMarker({ point, color, shape, badgeImage, glowId }: {
  point: MapPoint;
  color: string;
  shape: Shape;
  badgeImage: string | null;
  glowId: string;
}) {
  return (
    <g className="spot-marker" transform={`translate(${point.x} ${point.y})`}>
      <circle r="26" fill={`url(#${glowId})`} pointerEvents="none" />
      <circle r="18" fill="transparent" />
      <line x1="0" y1="-27" x2="0" y2="-16" stroke="#f6c453" strokeWidth="2" />
      {badgeImage ? (
        <image href={badgeImage} x="-16" y="-16" width="32" height="32" preserveAspectRatio="xMidYMid meet" />
      ) : shape === 'star' ? (
        <polygon points={MARKER_STAR} fill={color} stroke="#fff3c4" strokeWidth="2" strokeLinejoin="round" />
      ) : shape === 'crystal' ? (
        <g>
          <polygon points="0,-17 11,0 0,17 -11,0" fill={color} stroke="#fff3c4" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="0,-17 11,0 0,0 -11,0" fill="#ffffff" opacity="0.28" />
        </g>
      ) : (
        <g>
          <circle r="13" fill={color} stroke="#fff3c4" strokeWidth="2.2" />
          <ellipse cx="-4" cy="-4" rx="4" ry="2.6" fill="#ffffff" opacity="0.55" />
        </g>
      )}
    </g>
  );
}
