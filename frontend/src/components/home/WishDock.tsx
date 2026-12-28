import type { Bootstrap } from '../../../../backend/shared/types';

function pluralWishes(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'пожелание';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'пожелания';
  return 'пожеланий';
}

export function WishDock({ data, canWrite, offlineArchive, onEdit }: {
  data: Bootstrap;
  canWrite: boolean;
  offlineArchive: boolean;
  onEdit: () => void;
}) {
  const { user, settings, devMode, loginEnabled, myWish } = data;
  let ctaLabel: string;
  let ctaDisabled = false;
  if (!user) {
    if (devMode) {
      ctaLabel = 'Войти и повесить игрушку';
    } else if (loginEnabled) {
      ctaLabel = 'Войти через Discord';
    } else {
      ctaLabel = 'Вход через Discord недоступен';
      ctaDisabled = true;
    }
  } else if (user.banned) {
    ctaLabel = 'Аккаунт заблокирован';
    ctaDisabled = true;
  } else if (!settings.submissionsOpen && !user.isAdmin) {
    ctaLabel = 'Приём пожеланий закрыт';
    ctaDisabled = true;
  } else {
    ctaLabel = myWish ? 'Изменить моё пожелание' : 'Повесить игрушку';
  }

  const handleCta = () => {
    if (!user) {
      if (devMode || loginEnabled) {
        window.location.href = devMode ? '/api/auth/dev?as=user' : '/api/auth/login';
      }
      return;
    }
    if (canWrite) onEdit();
  };

  return (
    <div className="cta-dock">
      {!offlineArchive && (
        <button className="btn btn-primary btn-cta" onClick={handleCta} disabled={ctaDisabled}>
          {ctaLabel}
        </button>
      )}
      {data.wishes.length > 0 && (
        <div className="wish-counter">
          {data.stats.wishes} {pluralWishes(data.stats.wishes)} на ёлке
          {user && myWish && !myWish.hidden ? ' · твоя игрушка уже там' : ''}
        </div>
      )}
    </div>
  );
}
