import { BrandMark } from './BrandMark';

export function HomeLoading({ loadError, onRetry }: { loadError: string | null; onRetry: () => void }) {
  return (
    <div className="home loading-screen">
      <div className="loader">
        <BrandMark />
        <div className="loader-title">Ёлка желаний</div>
        <div className="loader-sub">{loadError ?? 'Зажигаем огоньки…'}</div>
        {loadError && (
          <button className="btn btn-primary" onClick={onRetry}>
            Попробовать снова
          </button>
        )}
      </div>
    </div>
  );
}

export function SceneLoading({ ready }: { ready: boolean }) {
  return (
    <div className={`scene-loader ${ready ? 'is-hidden' : ''}`} aria-hidden={ready}>
      <div className="loader">
        <BrandMark />
        <div className="loader-title">Ёлка желаний</div>
        <div className="loader-sub">Зажигаем огоньки…</div>
      </div>
    </div>
  );
}
