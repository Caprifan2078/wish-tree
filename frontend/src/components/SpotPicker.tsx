import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from 'react';
import { defaultSpotForSlot } from '../../../backend/shared/placement';
import type { PublicWish, Shape, WishSpot } from '../../../backend/shared/types';
import { normalizeAngle } from '../../../backend/shared/wish';
import { SpotTreeArt, SpotTreeCrown, SpotTreeMarker } from './spotPicker/SpotTreeArt';
import {
  isOnTree, MAP_HEIGHT, MAP_WIDTH, projectSpot, sideForAngle, spotAtPoint, TREE_SIDES, type MapPoint,
} from './spotPicker/treeMap';

type MapPointerEvent = PointerEvent<SVGSVGElement>;

interface PointerGesture {
  id: number;
  startX: number;
  startY: number;
  startAngle: number;
  width: number;
  grabOffset: MapPoint | null;
  moved: boolean;
}

interface SpotPickerProps {
  value: WishSpot | null;
  preview: WishSpot;
  wishes: readonly Pick<PublicWish, 'id' | 'slot' | 'spot'>[];
  editingId: number | undefined;
  onChange: (spot: WishSpot) => void;
  color: string;
  shape: Shape;
  badgeImage?: string | null | undefined;
}

function mapPoint(event: MapPointerEvent, rect = event.currentTarget.getBoundingClientRect()): MapPoint {
  return {
    x: (event.clientX - rect.left) * MAP_WIDTH / rect.width,
    y: (event.clientY - rect.top) * MAP_HEIGHT / rect.height,
  };
}

export default function SpotPicker({
  value, preview, wishes, editingId, onChange, color, shape, badgeImage = null,
}: SpotPickerProps) {
  const [viewAngle, setViewAngle] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const gestureRef = useRef<PointerGesture | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bgId = `spot-bg-${uid}`;
  const glowId = `spot-glow-${uid}`;
  const shown = value ?? preview;
  const angle = viewAngle ?? sideForAngle(shown.angle).angle;
  const side = sideForAngle(angle);
  const marker = projectSpot(shown, angle);
  const occupied = useMemo(
    () => wishes
      .filter((wish) => wish.id !== editingId)
      .map((wish) => ({ id: wish.id, spot: wish.spot ?? defaultSpotForSlot(wish.slot) })),
    [wishes, editingId],
  );

  useEffect(() => {
    if (value === null) setViewAngle(null);
  }, [value]);

  const place = (spot: WishSpot, view = angle) => {
    setViewAngle(view);
    onChange(spot);
  };

  const startGesture = (event: MapPointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || gestureRef.current) return;
    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const point = mapPoint(event, rect);
    const grabOffset = marker && event.target instanceof Element && event.target.closest('.spot-marker')
      ? { x: marker.x - point.x, y: marker.y - point.y }
      : null;
    gestureRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startAngle: angle,
      width: rect.width,
      grabOffset,
      moved: false,
    };
    event.preventDefault();
    svg.focus({ preventScroll: true });
    svg.setPointerCapture(event.pointerId);
  };

  const moveGesture = (event: MapPointerEvent) => {
    const gesture = gestureRef.current;
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.startX;
    if (!gesture.moved && Math.hypot(dx, event.clientY - gesture.startY) >= 5) {
      gesture.moved = true;
      setDragging(true);
    }
    if (gesture.moved) {
      if (gesture.grabOffset) {
        const point = mapPoint(event);
        place(spotAtPoint({
          x: point.x + gesture.grabOffset.x,
          y: point.y + gesture.grabOffset.y,
        }, gesture.startAngle), gesture.startAngle);
      } else {
        setViewAngle(normalizeAngle(gesture.startAngle + (dx / gesture.width) * Math.PI * 2));
      }
    }
    return gesture;
  };

  const endGesture = (event: MapPointerEvent) => {
    if (gestureRef.current?.id !== event.pointerId) return;
    gestureRef.current = null;
    setDragging(false);
  };

  return (
    <div className="spot-picker" role="group" aria-labelledby={`spot-label-${uid}`}>
      <div id={`spot-label-${uid}`} className="field-label spot-label">
        Место на ёлке
        <span className="spot-label-hint">Потяни ёлку вбок, затем нажми на ветку</span>
      </div>
      <div className="spot-sides" role="group" aria-label="Сторона ёлки">
        {TREE_SIDES.map((option) => (
          <button
            key={option.label}
            type="button"
            className={`shape-option spot-side ${option === side ? 'selected' : ''}`}
            aria-pressed={option === side}
            onClick={() => setViewAngle(option.angle)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <svg
        className={`spot-svg ${dragging ? 'is-dragging' : ''}`}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="img"
        tabIndex={0}
        aria-label="Перетащи ёлку, чтобы повернуть. Нажми на ветку или Enter, чтобы повесить игрушку. Стрелки сдвигают игрушку."
        onKeyDown={(event) => {
          let next: WishSpot;
          const visibleAngle = marker ? shown.angle : angle;
          switch (event.key) {
            case 'Enter': next = { t: shown.t, angle }; break;
            case 'ArrowUp': next = { t: Math.min(1, shown.t + 0.04), angle: visibleAngle }; break;
            case 'ArrowDown': next = { t: Math.max(0, shown.t - 0.04), angle: visibleAngle }; break;
            case 'ArrowLeft': next = { t: shown.t, angle: normalizeAngle(visibleAngle + 0.08) }; break;
            case 'ArrowRight': next = { t: shown.t, angle: normalizeAngle(visibleAngle - 0.08) }; break;
            default: return;
          }
          event.preventDefault();
          place(next, projectSpot(next, angle) ? angle : next.angle);
        }}
        onPointerDown={startGesture}
        onPointerMove={moveGesture}
        onPointerUp={(event) => {
          const gesture = moveGesture(event);
          if (gesture && !gesture.moved && !gesture.grabOffset) {
            const point = mapPoint(event);
            if (isOnTree(point)) place(spotAtPoint(point, gesture.startAngle));
          }
          endGesture(event);
        }}
        onPointerCancel={endGesture}
        onLostPointerCapture={endGesture}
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
        <SpotTreeArt bgId={bgId} />
        <SpotTreeCrown viewAngle={angle} />
        <g pointerEvents="none">
          {occupied.map(({ id, spot }) => {
            const point = projectSpot(spot, angle);
            return point && <circle key={id} className="spot-occupied" cx={point.x} cy={point.y} r="4" />;
          })}
        </g>
        {marker && <SpotTreeMarker point={marker} color={color} shape={shape} badgeImage={badgeImage} glowId={glowId} />}
      </svg>
      <div className="spot-meta">
        <span className="spot-status">
          {value ? (marker ? 'Место выбрано' : 'Игрушка на другой стороне') : 'Место подберётся автоматически'}
        </span>
        {occupied.length > 0 && <span className="spot-legend">Занятые места</span>}
      </div>
    </div>
  );
}
