import type { AuditEntry } from '../../../../backend/shared/types';
import { formatDate } from './formatDate';

const AUDIT_LABELS: Record<string, string> = {
  'wish.hide': 'скрыл(а) пожелание',
  'wish.unhide': 'вернул(а) пожелание',
  'wish.delete': 'удалил(а) пожелание',
  'wish.spot': 'переместил(а) игрушку',
  'user.ban': 'забанил(а) пользователя',
  'user.unban': 'разбанил(а) пользователя',
  'settings.update': 'изменил(а) настройки',
};

function actionIcon(entry: AuditEntry): string {
  if (entry.action === 'wish.delete') return '🗑';
  if (entry.action === 'wish.hide') return '🙈';
  if (entry.action === 'wish.unhide') return '👁';
  if (entry.action === 'wish.spot') return '📍';
  if (entry.action === 'user.ban') return '⛔';
  if (entry.action === 'user.unban') return '✅';
  return '⚙️';
}

export function AuditPanel({ audit }: { audit: AuditEntry[] }) {
  return (
    <section className="admin-panel">
      {audit.length === 0 ? (
        <div className="admin-empty">Пока никаких действий не было.</div>
      ) : (
        <ul className="audit-list">
          {audit.map((entry) => (
            <li key={entry.id} className="audit-item">
              <span className="audit-icon">{actionIcon(entry)}</span>
              <div className="audit-body">
                <div>
                  <strong>{entry.actor}</strong>{' '}
                  {AUDIT_LABELS[entry.action] ?? entry.action}
                  {entry.target && <span className="audit-target"> {entry.target}</span>}
                </div>
                {entry.details && <div className="audit-details">{entry.details}</div>}
              </div>
              <time className="audit-time">{formatDate(entry.createdAt)}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
