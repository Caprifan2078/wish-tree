interface SettingsPanelProps {
  announcement: string;
  submissionsOpen: boolean;
  saving: boolean;
  setAnnouncement: (value: string) => void;
  setSubmissionsOpen: (value: boolean) => void;
  saveSettings: () => void;
}

export function SettingsPanel({
  announcement,
  submissionsOpen,
  saving,
  setAnnouncement,
  setSubmissionsOpen,
  saveSettings,
}: SettingsPanelProps) {
  return (
    <section className="admin-panel settings-panel">
      <div className="setting-row">
        <div>
          <div className="setting-title">Приём пожеланий открыт</div>
          <div className="setting-sub">
            Если выключить, пользователи не смогут добавлять и менять пожелания (админ — сможет).
          </div>
        </div>
        <label className="switch">
          <input
            type="checkbox"
            checked={submissionsOpen}
            onChange={(e) => setSubmissionsOpen(e.target.checked)}
          />
          <span className="switch-track" />
        </label>
      </div>

      <div className="setting-row column">
        <div>
          <div className="setting-title">Объявление на главной</div>
          <div className="setting-sub">
            Появится плашкой под шапкой ёлки. Оставь пустым, чтобы скрыть.
          </div>
        </div>
        <textarea
          className="admin-announcement"
          value={announcement}
          maxLength={300}
          rows={3}
          onChange={(e) => setAnnouncement(e.target.value)}
          placeholder="Например: Ёлка открыта до 14 января — успей загадать желание!"
        />
        <div className="field-meta">
          <span className="hint">{announcement.length} / 300</span>
        </div>
      </div>

      <div className="modal-actions">
        <span className="flex-spacer" />
        <button
          className="btn btn-primary"
          onClick={saveSettings}
          disabled={saving}
        >
          {saving ? 'Сохраняю…' : 'Сохранить настройки'}
        </button>
      </div>
    </section>
  );
}
