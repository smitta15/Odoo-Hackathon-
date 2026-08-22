import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCheck,
  Megaphone,
  Filter,
  CheckCircle2,
  CalendarCheck,
  CalendarRange,
  DollarSign,
  Info,
  ExternalLink,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AppNotification } from '../types';
import { api } from '../services/api';
import { Modal } from '../components/Modal';

interface NotificationsPageProps {
  onNavigate: (page: string) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onNavigate }) => {
  const { user, isAdmin } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');

  // Broadcast Modal (Admin)
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.getNotifications();
      setNotifications(res.notifications || []);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAsRead = async (id: string, link?: string) => {
    try {
      await api.markNotificationRead(id);
      loadNotifications();
      if (link) {
        onNavigate(link.replace('/', ''));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      loadNotifications();
      setToastMsg('All notifications marked as read.');
      setTimeout(() => setToastMsg(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMsg) return;

    try {
      await api.broadcastAnnouncement(broadcastTitle, broadcastMsg);
      setShowBroadcastModal(false);
      setBroadcastTitle('');
      setBroadcastMsg('');
      setToastMsg('Company-wide announcement dispatched to all staff!');
      loadNotifications();
    } catch (err: any) {
      alert(err.message || 'Failed to broadcast');
    } finally {
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const filteredNotifs = notifications.filter((n) => {
    if (filterType === 'All') return true;
    if (filterType === 'Unread') return !n.isRead;
    return n.type.toLowerCase() === filterType.toLowerCase();
  });

  const getCategoryIcon = (type: string) => {
    switch (type) {
      case 'leave':
        return <CalendarRange className="w-4 h-4 text-amber-500" />;
      case 'attendance':
        return <CalendarCheck className="w-4 h-4 text-emerald-500" />;
      case 'payroll':
        return <DollarSign className="w-4 h-4 text-indigo-500" />;
      case 'announcement':
        return <Megaphone className="w-4 h-4 text-purple-500" />;
      default:
        return <Info className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 text-xs animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Notification & Alert Center</h1>
          <p className="text-xs text-slate-500">
            Real-time HR updates, leave approval notifications, payroll alerts, and broadcasts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-page-mark-all-read"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer shadow-2xs"
          >
            <CheckCheck className="w-4 h-4 text-indigo-600" />
            Mark All Read
          </button>
          {isAdmin && (
            <button
              id="btn-open-broadcast-modal"
              onClick={() => setShowBroadcastModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer shadow-xs"
            >
              <Megaphone className="w-4 h-4" />
              Broadcast Announcement
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-2 shadow-xs flex items-center gap-1 overflow-x-auto">
        {['All', 'Unread', 'Leave', 'Attendance', 'Payroll', 'Announcement'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterType(cat)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filterType === cat
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Loading notifications...
          </div>
        ) : filteredNotifs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No notifications matching selected filter.
          </div>
        ) : (
          filteredNotifs.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleMarkAsRead(notif.id, notif.link)}
              className={`p-4 flex items-start justify-between gap-4 transition-colors cursor-pointer hover:bg-slate-50/80 ${
                !notif.isRead ? 'bg-indigo-50/40' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs shrink-0 mt-0.5">
                  {getCategoryIcon(notif.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4
                      className={`text-xs font-bold ${
                        !notif.isRead ? 'text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {notif.title}
                    </h4>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0"></span>
                    )}
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-600">
                      {notif.type}
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs mt-1 leading-relaxed">{notif.message}</p>
                  <div className="flex items-center gap-4 mt-2 text-[10px] text-slate-400">
                    <span>{new Date(notif.createdAt).toLocaleString()}</span>
                    {notif.link && (
                      <span className="text-indigo-600 font-semibold flex items-center gap-0.5">
                        View related record <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {!notif.isRead && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkAsRead(notif.id);
                  }}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Broadcast Announcement Modal */}
      <Modal
        isOpen={showBroadcastModal}
        onClose={() => setShowBroadcastModal(false)}
        title="Broadcast Workforce Announcement"
        subtitle="Send high-priority notifications to all registered company employees"
        maxWidth="md"
      >
        <form onSubmit={handleBroadcast} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Headline / Subject *</label>
            <input
              id="input-broadcast-title"
              type="text"
              required
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              placeholder="e.g. All-Hands Company Meeting & Policy Update"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Announcement Message *</label>
            <textarea
              id="input-broadcast-msg"
              rows={4}
              required
              value={broadcastMsg}
              onChange={(e) => setBroadcastMsg(e.target.value)}
              placeholder="Write the full announcement message here..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowBroadcastModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs cursor-pointer"
            >
              Broadcast Now
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
