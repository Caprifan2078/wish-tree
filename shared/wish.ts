import {
  BADGE_IDS,
  NICKNAME_MAX,
  PALETTE_HEX,
  SHAPES,
  WISH_MAX,
  type BadgeId,
  type Shape,
  type WishSpot,
} from './types.ts';

export interface WishInput {
  nickname: string | null;
  text: string;
  color: string;
  shape: Shape;
  badge: BadgeId;
  spot: WishSpot | null;
}

export type WishValidation =
  | { ok: true; value: WishInput }
  | { ok: false; error: string };

export function charCount(text: string): number {
  return Array.from(text).length;
}

/** Normalizes line endings and strips control characters that are not allowed in wishes. */
export function cleanWishText(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Maps any finite angle into [0, 2π). */
export function normalizeAngle(angle: number): number {
  const twoPi = Math.PI * 2;
  return ((angle % twoPi) + twoPi) % twoPi;
}

export function validateSpot(
  raw: unknown,
): { ok: true; value: WishSpot | null } | { ok: false; error: string } {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== 'object') {
    return { ok: false, error: 'Некорректное место на ёлке' };
  }
  const { t, angle } = raw as { t?: unknown; angle?: unknown };
  if (
    typeof t !== 'number' ||
    !Number.isFinite(t) ||
    t < 0 ||
    t > 1 ||
    typeof angle !== 'number' ||
    !Number.isFinite(angle)
  ) {
    return { ok: false, error: 'Некорректное место на ёлке' };
  }
  return { ok: true, value: { t, angle: normalizeAngle(angle) } };
}

export function validateWishInput(input: {
  nickname?: unknown;
  text?: unknown;
  color?: unknown;
  shape?: unknown;
  badge?: unknown;
  spot?: unknown;
}): WishValidation {
  let nickname: string | null = null;
  if (input.nickname !== undefined && input.nickname !== null) {
    if (typeof input.nickname !== 'string') {
      return { ok: false, error: 'Некорректный никнейм' };
    }
    const cleaned = cleanWishText(input.nickname).replace(/\n+/g, ' ').trim();
    const nickLength = charCount(cleaned);
    if (nickLength === 0) {
      return { ok: false, error: 'Укажи никнейм' };
    }
    if (nickLength > NICKNAME_MAX) {
      return { ok: false, error: `Никнейм не должен быть длиннее ${NICKNAME_MAX} символов` };
    }
    nickname = cleaned;
  }
  if (typeof input.text !== 'string') {
    return { ok: false, error: 'Текст пожелания обязателен' };
  }
  const text = cleanWishText(input.text);
  const length = charCount(text);
  if (length === 0) {
    return { ok: false, error: 'Напиши пожелание — хотя бы пару слов' };
  }
  if (length > WISH_MAX) {
    return { ok: false, error: `Пожелание не должно быть длиннее ${WISH_MAX} символов` };
  }
  const color = typeof input.color === 'string' ? input.color.toLowerCase() : '';
  if (!PALETTE_HEX.includes(color)) {
    return { ok: false, error: 'Выбери цвет игрушки из палитры' };
  }
  const shape = typeof input.shape === 'string' ? input.shape : '';
  if (!(SHAPES as readonly string[]).includes(shape)) {
    return { ok: false, error: 'Выбери форму игрушки' };
  }
  const badge = input.badge === undefined ? 'none' : input.badge;
  if (typeof badge !== 'string' || !BADGE_IDS.includes(badge)) {
    return { ok: false, error: 'Неизвестный символ клана' };
  }
  const spot = validateSpot(input.spot);
  if (!spot.ok) return spot;
  return {
    ok: true,
    value: {
      nickname,
      text,
      color,
      shape: shape as Shape,
      badge: badge as BadgeId,
      spot: spot.value,
    },
  };
}
