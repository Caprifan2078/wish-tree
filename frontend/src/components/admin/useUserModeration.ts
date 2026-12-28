import { useState } from 'react';
import type { AdminUser } from '../../../../backend/shared/types';
import { api } from '../../lib/api';
import type { AdminAction } from './useAdminOverview';

export function useUserModeration(act: AdminAction) {
  const [banTarget, setBanTarget] = useState<AdminUser | null>(null);
  const [banReason, setBanReason] = useState('');

  const openBan = (user: AdminUser) => {
    setBanReason('');
    setBanTarget(user);
  };

  const unban = (user: AdminUser) => {
    void act(
      `ban-${user.id}`,
      () =>
        api(`/api/admin/users/${user.id}/ban`, {
          method: 'POST',
          body: JSON.stringify({ ban: false }),
        }),
      'Пользователь разбанен',
    );
  };

  const submitBan = async () => {
    if (!banTarget) return;
    const target = banTarget;
    setBanTarget(null);
    await act(
      `ban-${target.id}`,
      () =>
        api(`/api/admin/users/${target.id}/ban`, {
          method: 'POST',
          body: JSON.stringify({ ban: true, reason: banReason }),
        }),
      'Пользователь забанен',
    );
    setBanReason('');
  };

  return { banTarget, banReason, setBanReason, openBan, unban, submitBan, closeBan: () => setBanTarget(null) };
}
