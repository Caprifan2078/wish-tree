import type { AdminOverview } from '../../../../backend/shared/types';

export function AdminStats({ stats }: { stats: AdminOverview['stats'] }) {
  return (
    <section className="stat-grid" aria-label="Статистика">
      <div className="stat-card">
        <div className="stat-value">{stats.visible}</div>
        <div className="stat-label">видимых пожеланий</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{stats.wishes}</div>
        <div className="stat-label">всего пожеланий</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{stats.hidden}</div>
        <div className="stat-label">скрыто</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{stats.users}</div>
        <div className="stat-label">пользователей</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{stats.banned}</div>
        <div className="stat-label">забанено</div>
      </div>
    </section>
  );
}
