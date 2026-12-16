import { BADGE_IDS, PALETTE_HEX, SHAPES, WISH_MAX, type BadgeId, type Shape } from './types';

export interface WishInput {
  text: string;
  color: string;
  shape: Shape;
  badge: BadgeId;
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

export function validateWishInput(input: {
  text?: unknown;
  color?: unknown;
  shape?: unknown;
  badge?: unknown;
}): WishValidation {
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
  return {
    ok: true,
    value: { text, color, shape: shape as Shape, badge: badge as BadgeId },
  };
}
