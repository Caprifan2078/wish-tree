import type { AdminOverview } from '../../../../backend/shared/types';

export type Tab = 'wishes' | 'users' | 'settings' | 'audit';

export function AdminTabs({ overview, tab, onTabChange }: {
  overview: AdminOverview;
  tab: Tab;
  onTabChange: (tab: Tab) => void;
}) {
  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: 'wishes', label: 'Пожелания', count: overview.stats.wishes },
    { id: 'users', label: 'Пользователи', count: overview.stats.users },
    { id: 'settings', label: 'Настройки' },
    { id: 'audit', label: 'Журнал', count: overview.audit.length },
  ];

  return (
    <nav className="admin-tabs" aria-label="Разделы админки">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={`admin-tab ${tab === t.id ? 'active' : ''}`}
          onClick={() => onTabChange(t.id)}
        >
          {t.label}
          {typeof t.count === 'number' && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </nav>
  );
}
