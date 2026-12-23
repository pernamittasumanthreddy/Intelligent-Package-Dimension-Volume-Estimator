import React, { useEffect, useState } from 'react';
import { Database, HardDrive, Loader2, Megaphone, Save, Settings } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { adminApi, extractErrorMessage, notificationApi } from '../../services/api';
import { useToast } from '../../hooks/useToast';

interface SettingItem {
  key: string;
  value: string;
  description: string;
  updated_at: string;
}

export const AdminSettingsPage: React.FC = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<SettingItem[]>([]);
  const [storage, setStorage] = useState<{
    media_storage: { files: number; mb: number };
    sample_media_storage: { files: number; mb: number };
    database_engine: string;
    debug_mode: boolean;
    max_upload_mb: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [broadcast, setBroadcast] = useState({ title: '', message: '', level: 'info' });
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcast.title.trim() || !broadcast.message.trim()) {
      toast('Enter both announcement title and message.', 'warning');
      return;
    }
    setSendingBroadcast(true);
    try {
      const res = await notificationApi.broadcast(broadcast);
      toast(`Broadcast delivered to ${res.sent_count} active user(s).`, 'success');
      setBroadcast({ title: '', message: '', level: 'info' });
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    } finally {
      setSendingBroadcast(false);
    }
  };

  useEffect(() => {
    Promise.all([adminApi.systemSettings(), adminApi.storageDiagnostics()])
      .then(([sRes, stRes]) => {
        setSettings(sRes.results);
        setStorage(stRes);
      })
      .catch((err) => toast(extractErrorMessage(err, 'Failed to load settings.'), 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (item: SettingItem) => {
    setSavingKey(item.key);
    try {
      await adminApi.updateSystemSetting(item.key, item.value);
      toast(`Saved "${item.key}".`, 'success');
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <DashboardLayout
      variant="admin"
      title="System Settings & Storage"
      subtitle="Configure global platform defaults and inspect real server disk and database diagnostics."
    >
      {loading ? (
        <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      ) : (
        <div className="space-y-6">
          {/* Storage & Runtime Diagnostics */}
          {storage && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-3xl bg-charcoal text-ivory p-6">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-mutedgrey">
                  <HardDrive className="h-4 w-4 text-industrial" />
                  Uploaded Media Storage
                </div>
                <p className="num-mono text-3xl font-bold text-industrial mt-2">{storage.media_storage.mb} MB</p>
                <p className="text-xs text-ivory/70 mt-1">{storage.media_storage.files} stored image files</p>
              </div>
              <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-mutedgrey-dark">
                  <Database className="h-4 w-4 text-industrial" />
                  Database Engine
                </div>
                <p className="font-display text-2xl font-bold text-charcoal mt-2 capitalize">{storage.database_engine}</p>
                <p className="text-xs text-mutedgrey-dark mt-1">Max upload limit: {storage.max_upload_mb} MB</p>
              </div>
              <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-mutedgrey-dark">
                  <Settings className="h-4 w-4 text-industrial" />
                  Runtime Mode
                </div>
                <p className="font-display text-2xl font-bold text-charcoal mt-2">{storage.debug_mode ? 'Development' : 'Production'}</p>
                <p className="text-xs text-mutedgrey-dark mt-1">Sample assets: {storage.sample_media_storage.files} files ({storage.sample_media_storage.mb} MB)</p>
              </div>
            </div>
          )}

          {/* Editable System Settings */}
          <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel space-y-4">
            <h2 className="font-display text-lg font-bold text-charcoal">Global Configuration</h2>
            <div className="divide-y divide-ivory-200">
              {settings.map((item, idx) => (
                <div key={item.key} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <p className="num-mono text-xs font-bold text-charcoal">{item.key}</p>
                    <p className="text-xs text-mutedgrey-dark mt-0.5">{item.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.value}
                      onChange={(e) =>
                        setSettings((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s))
                        )
                      }
                      className="num-mono w-48 rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={savingKey === item.key}
                      onClick={() => handleSave(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-industrial px-3.5 py-2 text-xs font-bold text-charcoal hover:bg-industrial-hover disabled:opacity-60"
                    >
                      {savingKey === item.key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Broadcast Announcement Panel */}
          <form onSubmit={handleBroadcast} className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel space-y-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-industrial" />
              <h2 className="font-display text-lg font-bold text-charcoal">Broadcast Announcement</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Announcement title..."
                value={broadcast.title}
                onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
              />
              <select
                value={broadcast.level}
                onChange={(e) => setBroadcast({ ...broadcast, level: e.target.value })}
                className="rounded-xl border border-ivory-300 bg-ivory px-3 py-2.5 text-sm"
              >
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Write a message for all active warehouse users..."
              value={broadcast.message}
              onChange={(e) => setBroadcast({ ...broadcast, message: e.target.value })}
              className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={sendingBroadcast}
              className="inline-flex items-center gap-2 rounded-xl bg-charcoal px-5 py-2.5 text-xs font-bold text-ivory hover:bg-industrial hover:text-charcoal transition-colors disabled:opacity-60"
            >
              {sendingBroadcast && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Send to Active Users
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};
