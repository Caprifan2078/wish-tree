import { PALETTE, SHAPES, SHAPE_LABELS, type Shape } from '../../../../backend/shared/types';

export function OrnamentAppearance({ color, shape, outfitLocked, setColor, setShape }: {
  color: string;
  shape: Shape;
  outfitLocked: boolean;
  setColor: (value: string) => void;
  setShape: (value: Shape) => void;
}) {
  return (
    <>
      <div className={`field-label ${outfitLocked ? 'is-locked' : ''}`}>Цвет игрушки</div>
      <div
        className={`swatches ${outfitLocked ? 'is-locked' : ''}`}
        role="radiogroup"
        aria-label="Цвет игрушки"
        aria-disabled={outfitLocked}
      >
        {PALETTE.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={color === c.hex}
            aria-label={c.label}
            title={c.label}
            disabled={outfitLocked}
            className={`swatch ${color === c.hex ? 'selected' : ''}`}
            style={{ background: `radial-gradient(circle at 32% 28%, #ffffffcc 0%, ${c.hex} 38%, #00000055 100%)` }}
            onClick={() => setColor(c.hex)}
          />
        ))}
      </div>

      <div className={`field-label ${outfitLocked ? 'is-locked' : ''}`}>Форма</div>
      <div
        className={`shape-options ${outfitLocked ? 'is-locked' : ''}`}
        role="radiogroup"
        aria-label="Форма игрушки"
        aria-disabled={outfitLocked}
      >
        {SHAPES.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={shape === s}
            disabled={outfitLocked}
            className={`shape-option ${shape === s ? 'selected' : ''}`}
            onClick={() => setShape(s)}
          >
            <span className="shape-glyph" style={{ color }}>
              {s === 'ball' ? '●' : s === 'star' ? '★' : '◆'}
            </span>
            {SHAPE_LABELS[s]}
          </button>
        ))}
      </div>
    </>
  );
}
