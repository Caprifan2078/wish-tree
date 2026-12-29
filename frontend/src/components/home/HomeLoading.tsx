import { Component, type ReactNode } from 'react';
import { BrandMark } from './BrandMark';

export function SceneLoading({ ready, error, onRetry }: {
  ready: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <div className={`scene-loader ${ready ? 'is-hidden' : ''}`} aria-hidden={ready}>
      <div className="loader">
        <BrandMark />
        <div className="loader-title">Ёлка желаний</div>
        <div className="loader-sub" role={error ? 'alert' : 'status'}>{error ?? 'Зажигаем огоньки…'}</div>
        {error && (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Попробовать снова
          </button>
        )}
      </div>
    </div>
  );
}

export class SceneLoadBoundary extends Component<{
  children: ReactNode;
  onError: () => void;
}, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
