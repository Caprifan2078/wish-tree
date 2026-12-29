import { useState } from 'react';
import { api } from '../lib/api';
import { AdminAccess } from './admin/AdminAccess';
import { AdminHeader } from './admin/AdminHeader';
import { AdminStats } from './admin/AdminStats';
import { AdminTabs, type Tab } from './admin/AdminTabs';
import { AuditPanel } from './admin/AuditPanel';
import { BanDialog } from './admin/BanDialog';
import { SettingsPanel } from './admin/SettingsPanel';
import { SpotDialog } from './admin/SpotDialog';
import { UsersPanel } from './admin/UsersPanel';
import { WishesPanel } from './admin/WishesPanel';
import { useAdminOverview } from './admin/useAdminOverview';
import { useUserModeration } from './admin/useUserModeration';
import { useWishModeration } from './admin/useWishModeration';

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('wishes');
  const [search, setSearch] = useState('');
  const [sortUsersByVisit, setSortUsersByVisit] = useState(false);
  const {
    overview, authState, deniedStatus, devMode, loadError, loadOverview, handleLogout,
    announcement, setAnnouncement, submissionsOpen, setSubmissionsOpen, toast, showToast, busyKey, act,
  } = useAdminOverview();
  const wishes = useWishModeration(act);
  const users = useUserModeration(act);

  if (authState !== 'ok' || !overview) {
    return (
      <AdminAccess
        authState={authState}
        loadError={loadError}
        deniedStatus={deniedStatus}
        devMode={devMode}
        onRetry={() => void loadOverview()}
      />
    );
  }

  const saveSettings = () => {
    void act(
      'settings',
      () =>
        api('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify({ announcement, submissionsOpen }),
        }),
      'Настройки сохранены',
    );
  };

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <AdminHeader wishes={overview.wishes} onLogout={() => void handleLogout()} showToast={showToast} />
        <AdminStats stats={overview.stats} />
        <AdminTabs overview={overview} tab={tab} onTabChange={setTab} />

        {tab === 'wishes' && (
          <WishesPanel
            wishes={overview.wishes}
            search={search}
            onSearch={setSearch}
            busyKey={busyKey}
            confirmDeleteId={wishes.confirmDeleteId}
            openSpot={wishes.openSpot}
            setHide={wishes.setHide}
            removeWish={wishes.removeWish}
          />
        )}
        {tab === 'users' && (
          <UsersPanel
            users={overview.users}
            currentUserId={overview.currentUserId}
            search={search}
            onSearch={setSearch}
            sortByVisit={sortUsersByVisit}
            onSortByVisit={setSortUsersByVisit}
            busyKey={busyKey}
            openBan={users.openBan}
            unban={users.unban}
          />
        )}
        {tab === 'settings' && (
          <SettingsPanel
            announcement={announcement}
            submissionsOpen={submissionsOpen}
            saving={busyKey === 'settings'}
            setAnnouncement={setAnnouncement}
            setSubmissionsOpen={setSubmissionsOpen}
            saveSettings={saveSettings}
          />
        )}
        {tab === 'audit' && <AuditPanel audit={overview.audit} />}
      </div>

      {wishes.spotTarget && (
        <SpotDialog
          spotTarget={wishes.spotTarget}
          wishes={overview.wishes}
          spotDraft={wishes.spotDraft}
          setSpotDraft={wishes.setSpotDraft}
          saving={busyKey === `spot-${wishes.spotTarget.id}`}
          onClose={wishes.closeSpot}
          onSave={() => void wishes.submitSpot()}
        />
      )}
      {users.banTarget && (
        <BanDialog
          banTarget={users.banTarget}
          banReason={users.banReason}
          setBanReason={users.setBanReason}
          onClose={users.closeBan}
          onBan={() => void users.submitBan()}
        />
      )}

      {toast && (
        <div className="toast admin-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
