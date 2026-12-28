import { describe, expect, it } from 'vitest';
import { charCount, cleanWishText, validateWishInput } from '../shared/wish';
import { PALETTE, WISH_MAX } from '../shared/types';

const base = { color: PALETTE[0].hex, shape: 'ball' };

describe('wish validation', () => {
  it('accepts a valid wish and trims it', () => {
    const result = validateWishInput({ ...base, text: '  Пусть всё получится!  ' });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.text).toBe('Пусть всё получится!');
  });

  it('rejects empty or whitespace-only wishes', () => {
    expect(validateWishInput({ ...base, text: '   \n  ' }).ok).toBe(false);
    expect(validateWishInput({ ...base, text: undefined }).ok).toBe(false);
  });

  it('counts unicode code points and enforces the 1000 character limit', () => {
    const emoji = '🎄'.repeat(WISH_MAX);
    expect(charCount(emoji)).toBe(1000);
    expect(validateWishInput({ ...base, text: emoji }).ok).toBe(true);
    const tooLong = validateWishInput({ ...base, text: '🎄'.repeat(WISH_MAX + 1) });
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.error).toContain('1000');
  });

  it('rejects colors outside the palette and unknown shapes', () => {
    expect(validateWishInput({ ...base, text: 'привет', color: '#000000' }).ok).toBe(false);
    expect(validateWishInput({ ...base, text: 'привет', shape: 'bell' }).ok).toBe(false);
  });

  it('defaults the clan badge to none and validates known badges', () => {
    const withoutBadge = validateWishInput({ ...base, text: 'привет' });
    expect(withoutBadge.ok).toBe(true);
    if (withoutBadge.ok) expect(withoutBadge.value.badge).toBe('none');
    const withCrest = validateWishInput({ ...base, text: 'привет', badge: 'crest' });
    expect(withCrest.ok).toBe(true);
    if (withCrest.ok) expect(withCrest.value.badge).toBe('crest');
    expect(validateWishInput({ ...base, text: 'привет', badge: 'dragon' }).ok).toBe(false);
  });

  it('normalizes line endings and strips control characters', () => {
    const cleaned = cleanWishText('строка1\r\nстрока2\u0000\u0007\n\n\n\nстрока3');
    expect(cleaned).toBe('строка1\nстрока2\n\nстрока3');
  });

  it('accepts and trims a nickname, falling back to null when omitted', () => {
    const withNick = validateWishInput({ ...base, text: 'привет', nickname: '  Снежная Лиса  ' });
    expect(withNick.ok).toBe(true);
    if (withNick.ok) expect(withNick.value.nickname).toBe('Снежная Лиса');
    const omitted = validateWishInput({ ...base, text: 'привет' });
    expect(omitted.ok).toBe(true);
    if (omitted.ok) expect(omitted.value.nickname).toBeNull();
    expect(validateWishInput({ ...base, text: 'привет', nickname: '   ' }).ok).toBe(false);
    expect(validateWishInput({ ...base, text: 'привет', nickname: 'а'.repeat(41) }).ok).toBe(false);
    expect(validateWishInput({ ...base, text: 'привет', nickname: 123 }).ok).toBe(false);
  });

  it('accepts an optional manual spot and normalizes its angle', () => {
    const result = validateWishInput({
      ...base,
      text: 'привет',
      spot: { t: 0.42, angle: -Math.PI / 2 },
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.spot?.t).toBe(0.42);
      expect(result.value.spot?.angle).toBeCloseTo((Math.PI * 3) / 2);
    }
    const auto = validateWishInput({ ...base, text: 'привет', spot: null });
    expect(auto.ok).toBe(true);
    if (auto.ok) expect(auto.value.spot).toBeNull();
  });

  it('rejects malformed manual spots', () => {
    expect(validateWishInput({ ...base, text: 'привет', spot: { t: 1.2, angle: 0 } }).ok).toBe(false);
    expect(validateWishInput({ ...base, text: 'привет', spot: { t: -0.1, angle: 0 } }).ok).toBe(false);
    expect(validateWishInput({ ...base, text: 'привет', spot: { t: 0.5, angle: Number.NaN } }).ok).toBe(false);
    expect(validateWishInput({ ...base, text: 'привет', spot: 'top' }).ok).toBe(false);
  });
});
