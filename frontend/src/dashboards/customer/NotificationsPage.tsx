import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Info, Loader2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { notificationApi } from '../../services/api';
import { NotificationItem } from '../../types';
import { useToast } from '../../hooks/useToast';

export const NotificationsPage: React.FC = () => {
  const { toast } = useToast();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationApi.list();
      setItems(res.results);
      setUnread(res.unread_count);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkRead = async (id: number) => {
    await notificationApi.markRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    setUnread((prev) => Math.max(0, prev - 1));
  };

  const handleMarkAll = async () => {
    await notificationApi.markAllRead();
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnread(0);
    toast('All notifications marked read.', 'success');
  };

  const iconFor = (level: string) => {
    if (level === 'success') return <CheckCircle2 className="h-5 w-5 text-success shrink-0" />;
    if (level === 'warning' || level === 'error') return <AlertTriangle className="h-5 w-5 text-industrial shrink-0" />;
    return <Info className="h-5 w-5 text-mutedgrey-dark shrink-0" />;
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle={`${unread} unread measurement & calibration alerts`}
      actions={
        unread > 0 ? (
          <button
            type="button"
            onClick={handleMarkAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-industrial hover:text-charcoal"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
        ) : undefined
      }
    >
      {loading ? (
        <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-ivory-300 bg-white p-12 text-center shadow-panel">
          <Bell className="h-8 w-8 text-mutedgrey mx-auto mb-2" />
          <p className="font-bold text-charcoal">All caught up</p>
          <p className="text-sm text-mutedgrey-dark mt-1">Analysis updates and calibration reminders will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 shadow-panel flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.is_read ? 'border-ivory-200 bg-white opacity-80' : 'border-industrial/50 bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                {iconFor(n.level)}
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-charcoal">{n.title}</h3>
                    {!n.is_read && <span className="h-2 w-2 rounded-full bg-industrial" />}
                  </div>
                  <p className="text-xs text-mutedgrey-dark mt-0.5">{n.message}</p>
                  <p className="num-mono text-[10px] text-mutedgrey mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.link_path && (
                  <Link
                    to={n.link_path}
                    onClick={() => !n.is_read && handleMarkRead(n.id)}
                    className="rounded-xl bg-ivory px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-industrial transition-colors"
                  >
                    Open →
                  </Link>
                )}
                {!n.is_read && (
                  <button
                    onClick={() => handleMarkRead(n.id)}
                    className="rounded-xl border border-ivory-300 px-3 py-1.5 text-xs font-semibold text-mutedgrey-dark hover:text-charcoal"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
