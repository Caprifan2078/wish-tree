import { describe, expect, it } from 'vitest';
import { buildWishArchiveHtml } from '../src/lib/exportHtml';
import { defaultSpotForSlot } from '../../backend/shared/placement';
import type { AdminWish } from '../../backend/shared/types';

const sample = (over: Partial<AdminWish>): AdminWish => ({
  id: 1,
  userId: 1,
  text: 'Пусть всё получится',
  color: '#f6c453',
  shape: 'ball',
  badge: 'none',
  slot: 0,
  spot: null,
  hidden: false,
  nickname: 'Гость',
  username: 'guest',
  discordId: 'dev-user',
  avatarUrl: null,
  banned: false,
  createdAt: '2026-12-20 10:00:00',
  updatedAt: '2026-12-20 10:00:00',
  ...over,
});

describe('standalone wish archive', () => {
  it('builds a self-contained HTML page with all wishes and embedded images', () => {
    const savedSpot = { t: 0.6, angle: 1.5 };
    const html = buildWishArchiveHtml(
      [
        sample({ id: 1, nickname: 'Лиса', text: 'Снега и тепла', badge: 'crest', slot: 0 }),
        sample({ id: 2, nickname: 'Мишка', text: 'Мёда', hidden: true, slot: 1, spot: savedSpot }),
      ],
      { crest: 'data:image/webp;base64,AAAA' },
      new Date('2027-01-03T12:00:00Z'),
    );
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('window.__ARCHIVE__ =');
    expect(html).toContain('Снега и тепла');
    expect(html).toContain('data:image/webp;base64,AAAA');
    expect(html).toContain('"hidden":true');
    expect(html).toContain(`"spot":${JSON.stringify(defaultSpotForSlot(0))}`);
    expect(html).toContain(`"spot":${JSON.stringify(savedSpot)}`);
    expect(html).not.toContain('"rank":');
    expect(html).not.toContain('http://');
    expect(html).not.toContain('https://');
  });

  it('escapes user text so it cannot break out of the embedded JSON script', () => {
    const html = buildWishArchiveHtml([
      sample({ text: '</script><script>alert(1)</script>', nickname: '<b>Хакер</b>' }),
    ]);
    expect(html).not.toContain('</script><script>alert(1)</script>');
    expect(html).not.toContain('<b>Хакер</b>');
    expect(html).toContain('\\u003c/script>\\u003cscript>alert(1)');
  });
});
