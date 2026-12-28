import { useState } from 'react';
import type { AdminWish, WishSpot } from '../../../../backend/shared/types';
import { api } from '../../lib/api';
import type { AdminAction } from './useAdminOverview';

export function useWishModeration(act: AdminAction) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [spotTarget, setSpotTarget] = useState<AdminWish | null>(null);
  const [spotDraft, setSpotDraft] = useState<WishSpot | null>(null);

  const setHide = (wish: AdminWish) => {
    void act(
      `hide-${wish.id}`,
      () =>
        api(`/api/admin/wishes/${wish.id}/hide`, {
          method: 'POST',
          body: JSON.stringify({ hidden: !wish.hidden }),
        }),
      wish.hidden ? 'Пожелание возвращено на ёлку' : 'Пожелание скрыто с ёлки',
    );
  };

  const removeWish = (wish: AdminWish) => {
    if (confirmDeleteId !== wish.id) {
      setConfirmDeleteId(wish.id);
      window.setTimeout(() => {
        setConfirmDeleteId((current) => (current === wish.id ? null : current));
      }, 4000);
      return;
    }
    setConfirmDeleteId(null);
    void act(
      `delete-${wish.id}`,
      () => api(`/api/admin/wishes/${wish.id}`, { method: 'DELETE' }),
      'Пожелание удалено навсегда',
    );
  };

  const openSpot = (wish: AdminWish) => {
    setSpotTarget(wish);
    setSpotDraft(wish.spot);
  };

  const submitSpot = async () => {
    if (!spotTarget) return;
    const target = spotTarget;
    setSpotTarget(null);
    await act(
      `spot-${target.id}`,
      () =>
        api(`/api/admin/wishes/${target.id}/spot`, {
          method: 'PUT',
          body: JSON.stringify({ spot: spotDraft }),
        }),
      'Место игрушки обновлено',
    );
  };

  return {
    confirmDeleteId,
    spotTarget,
    spotDraft,
    setSpotDraft,
    setHide,
    removeWish,
    openSpot,
    submitSpot,
    closeSpot: () => setSpotTarget(null),
  };
}
