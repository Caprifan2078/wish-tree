import { useRef } from 'react';
import type { Group } from 'three';
import { useAttachedFrame } from './useAttachedFrame';

const MOSCOW_OFFSET_MS = 3 * 60 * 60 * 1000;
const FULL_TURN = Math.PI * 2;

export function useMoscowClockHands() {
  const hourRef = useRef<Group>(null);
  const minuteRef = useRef<Group>(null);
  const secondRef = useRef<Group>(null);

  useAttachedFrame(() => {
    const moscowTime = new Date(Date.now() + MOSCOW_OFFSET_MS);
    const secondTurn = (moscowTime.getUTCSeconds() + moscowTime.getUTCMilliseconds() / 1000) / 60;
    const minuteTurn = (moscowTime.getUTCMinutes() + secondTurn) / 60;
    const hourTurn = (moscowTime.getUTCHours() % 12 + minuteTurn) / 12;

    if (hourRef.current) hourRef.current.rotation.z = -hourTurn * FULL_TURN;
    if (minuteRef.current) minuteRef.current.rotation.z = -minuteTurn * FULL_TURN;
    if (secondRef.current) secondRef.current.rotation.z = -secondTurn * FULL_TURN;
  });

  return { hourRef, minuteRef, secondRef };
}
