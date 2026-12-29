import type { BadgeId, PublicWish, Shape } from '../../shared/types.ts';
import { avatarUrl } from '../users.ts';

export interface WishRow {
  id: number;
  user_id: number;
  text: string;
  color: string;
  shape: string;
  badge: string;
  nickname: string | null;
  slot: number;
  spot_t: number | null;
  spot_angle: number | null;
  hidden: number;
  updated_at: string;
  display_name: string;
  username: string;
  avatar: string | null;
  discord_id: string;
  banned_at: string | null;
}

export function publicWish(row: WishRow): PublicWish {
  return {
    id: row.id,
    text: row.text,
    color: row.color,
    shape: row.shape as Shape,
    badge: (row.badge ?? 'none') as BadgeId,
    slot: row.slot,
    spot:
      row.spot_t !== null && row.spot_angle !== null
        ? { t: row.spot_t, angle: row.spot_angle }
        : null,
    nickname: row.nickname?.trim() || row.display_name,
    avatarUrl: avatarUrl(row.discord_id, row.avatar),
    updatedAt: row.updated_at,
  };
}
