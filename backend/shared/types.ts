export const PALETTE = [
  { id: 'gold', hex: '#f6c453', label: 'Золото' },
  { id: 'red', hex: '#ff5d5d', label: 'Рубин' },
  { id: 'emerald', hex: '#3ddc97', label: 'Изумруд' },
  { id: 'ice', hex: '#7fd8ff', label: 'Лёд' },
  { id: 'violet', hex: '#b98cff', label: 'Аметист' },
  { id: 'pink', hex: '#ff8fc8', label: 'Розовый' },
  { id: 'orange', hex: '#ffa94d', label: 'Мандарин' },
  { id: 'silver', hex: '#e2ecff', label: 'Серебро' },
] as const;

export const PALETTE_HEX: readonly string[] = PALETTE.map((c) => c.hex);

export const SHAPES = ['ball', 'star', 'crystal'] as const;
export type Shape = (typeof SHAPES)[number];

export const SHAPE_LABELS: Record<Shape, string> = {
  ball: 'Шар',
  star: 'Звезда',
  crystal: 'Кристалл',
};

export const CLAN_BADGES = [
  { id: 'none', label: 'Без символа', image: null, orb: null, kind: 'none' },
  {
    id: 'crest',
    label: 'Герб клана',
    image: '/clan/ornament-crest.webp',
    orb: '/clan/orb-crest.webp',
    kind: 'orb',
  },
  {
    id: 'festive',
    label: 'Зимний герб',
    image: '/clan/ornament-festive.webp',
    orb: '/clan/orb-festive.webp',
    kind: 'orb',
  },
  {
    id: 'elephant',
    label: 'Слон',
    image: '/clan/gingerbread-elephant.webp',
    orb: null,
    kind: 'figurine',
  },
  { id: 'horse', label: 'Конь', image: '/clan/gingerbread-horse.webp', orb: null, kind: 'figurine' },
  { id: 'boar', label: 'Кабан', image: '/clan/gingerbread-boar.webp', orb: null, kind: 'figurine' },
] as const;

export type BadgeId = (typeof CLAN_BADGES)[number]['id'];
export type BadgeKind = (typeof CLAN_BADGES)[number]['kind'];
export const BADGE_IDS: readonly string[] = CLAN_BADGES.map((b) => b.id);

export function badgeInfo(id: string | null | undefined) {
  return CLAN_BADGES.find((b) => b.id === id) ?? CLAN_BADGES[0];
}

export const WISH_MAX = 1000;
export const NICKNAME_MAX = 40;

/** Manually picked spot on the tree: t = 0 (bottom branches) .. 1 (crown), angle in radians. */
export interface WishSpot {
  t: number;
  angle: number;
}

export interface PublicWish {
  id: number;
  text: string;
  color: string;
  shape: Shape;
  badge: BadgeId;
  slot: number;
  spot: WishSpot | null;
  nickname: string;
  avatarUrl: string | null;
  updatedAt: string;
  hidden?: boolean;
}

export interface SessionUser {
  id: number;
  discordId: string;
  nickname: string;
  username: string;
  avatarUrl: string | null;
  isAdmin: boolean;
  banned: boolean;
  banReason: string | null;
}

export interface PublicSettings {
  announcement: string;
  submissionsOpen: boolean;
}

export interface Bootstrap {
  user: SessionUser | null;
  devMode: boolean;
  loginEnabled: boolean;
  wishes: PublicWish[];
  roomWishes?: PublicWish[];
  myWish: PublicWish | null;
  myRoomWish?: PublicWish | null;
  settings: PublicSettings;
  stats: { wishes: number; people: number };
}

export interface AdminWish {
  id: number;
  userId: number;
  text: string;
  color: string;
  shape: Shape;
  badge: BadgeId;
  slot: number;
  spot: WishSpot | null;
  hidden: boolean;
  nickname: string;
  username: string;
  discordId: string;
  avatarUrl: string | null;
  banned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: number;
  discordId: string;
  nickname: string;
  username: string;
  avatarUrl: string | null;
  isAdmin: boolean;
  banned: boolean;
  banReason: string | null;
  createdAt: string;
  lastVisitAt: string | null;
  hasWish: boolean;
}

export interface AuditEntry {
  id: number;
  actor: string;
  action: string;
  target: string | null;
  details: string | null;
  createdAt: string;
}

export interface AdminOverview {
  currentUserId: number;
  wishes: AdminWish[];
  users: AdminUser[];
  settings: PublicSettings;
  audit: AuditEntry[];
  stats: {
    wishes: number;
    visible: number;
    hidden: number;
    users: number;
    banned: number;
  };
}
