import { CLAN_BADGES, type BadgeId } from '../../../../backend/shared/types';

export function ClanBadgeOptions({ badge, setBadge }: {
  badge: BadgeId;
  setBadge: (value: BadgeId) => void;
}) {
  const outfitLocked = badge !== 'none';
  return (
    <>
      <div className="field-label">Символ клана</div>
      <div className="badge-options" role="radiogroup" aria-label="Символ клана">
        {CLAN_BADGES.map((b) => (
          <button
            key={b.id}
            type="button"
            role="radio"
            aria-checked={badge === b.id}
            aria-label={b.label}
            title={b.label}
            className={`badge-option ${badge === b.id ? 'selected' : ''} ${
              b.image ? '' : 'badge-option-none'
            }`}
            onClick={() => setBadge(b.id)}
          >
            {b.image ? (
              <img src={b.image} alt="" loading="lazy" />
            ) : (
              <span className="badge-none-glyph">✕</span>
            )}
            <span className="badge-option-label">{b.label}</span>
          </button>
        ))}
      </div>
      <div className="field-meta">
        <span className="hint">
          {outfitLocked
            ? 'У символа клана свой цвет и форма — палитра и форма недоступны.'
            : 'Цвет и форма применяются к обычной игрушке.'}
        </span>
      </div>
    </>
  );
}
