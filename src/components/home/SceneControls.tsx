import type { SceneKind } from '../scene/types';

interface SceneControlsProps {
  scene: SceneKind;
  snow: boolean;
  autoRotate: boolean;
  onToggleSnow: () => void;
  onToggleRotate: () => void;
}

export function SceneControls({ scene, snow, autoRotate, onToggleSnow, onToggleRotate }: SceneControlsProps) {
  if (scene === 'bar') return null;
  return (
    <div className="controls">
      {scene === 'square' && (
        <button
          type="button"
          className={`chip ${snow ? 'active' : ''}`}
          aria-pressed={snow}
          onClick={onToggleSnow}
        >
          <span className="chip-icon">❄</span> Снег
        </button>
      )}
      <button
        type="button"
        className={`chip ${autoRotate ? 'active' : ''}`}
        aria-pressed={autoRotate}
        onClick={onToggleRotate}
      >
        <span className="chip-icon">⟳</span> Вращение
      </button>
    </div>
  );
}
