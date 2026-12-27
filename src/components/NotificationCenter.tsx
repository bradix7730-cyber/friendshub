import React, { useEffect, useRef, useState } from 'react';
import { Bell, Check, X, MessageSquare, Users, UserPlus } from 'lucide-react';
import { api, errorMessage } from '../utils/api';
import { playMessageSound, unlockSound } from '../utils/notify';

export type ThreadRef =
  | { kind: 'friend'; id: string; name: string }
  | { kind: 'group'; id: string; name: string };

interface NotifyPerson {
  id: string;
  name: string;
  avatar: string;
}

interface NotifyItem {
  type: 'request' | 'message' | 'group';
  id: string;
  name?: string;
  from: NotifyPerson | null;
  text?: string;
  createdAt: string;
  unread: number;
  request?: boolean;
}

interface NotificationsData {
  counts: { requests: number; messages: number; groups: number };
  items: NotifyItem[];
}

interface NotificationCenterProps {
  onOpen: (thread: ThreadRef) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ onOpen }) => {
  const [data, setData] = useState<NotificationsData>({ counts: { requests: 0, messages: 0, groups: 0 }, items: [] });
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastTotal = useRef<number | null>(null);

  const total = data.counts.requests + data.counts.messages + data.counts.groups;

  const load = async () => {
    try {
      const next = await api<NotificationsData>('GET', '/api/notifications');
      const nextTotal = next.counts.requests + next.counts.messages + next.counts.groups;
      // A new item arrived: play the sound and show a banner
      if (lastTotal.current !== null && nextTotal > lastTotal.current) {
        playMessageSound();
        const newest = next.items[0];
        if (newest) {
          const who = newest.from?.name ?? 'Someone';
          const label =
            newest.type === 'request' ? `${who} sent a friend request`
            : newest.type === 'group' ? `${newest.name}: ${who}: ${newest.text ?? ''}`
            : `${who}: ${newest.text ?? ''}`;
          setToast(label);
          window.setTimeout(() => setToast(null), 4000);
        }
      }
      lastTotal.current = nextTotal;
      setData(next);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const respond = async (id: string, accept: boolean) => {
    await api('POST', '/api/friends/respond', { userId: id, accept });
    load();
  };

  const openItem = async (item: NotifyItem) => {
    if (item.type === 'request') return;
    if (item.type === 'group') {
      await api('POST', '/api/notifications/read', { groupId: item.id });
      onOpen({ kind: 'group', id: item.id, name: item.name ?? 'Group' });
    } else {
      await api('POST', '/api/notifications/read', { userId: item.id });
      onOpen({ kind: 'friend', id: item.id, name: item.from?.name ?? 'Friend' });
    }
    setOpen(false);
    load();
  };

  const markAllRead = async () => {
    for (const item of data.items) {
      if (item.type === 'message') await api('POST', '/api/notifications/read', { userId: item.id });
      if (item.type === 'group') await api('POST', '/api/notifications/read', { groupId: item.id });
    }
    load();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          unlockSound();
          setOpen((v) => !v);
        }}
        aria-label={`Notifications, ${total} new`}
        className="relative p-2 rounded-xl bg-white border border-slate-200 text-slate-700 cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {total > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>

      {toast && (
        <div className="fixed top-3 left-3 right-3 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-2xl shadow-lg" role="status">
          {toast}
        </div>
      )}

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-2xl shadow-xl border border-slate-200 z-40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-900">Notifications</p>
            <button type="button" onClick={markAllRead} className="text-[11px] font-semibold text-purple-600 cursor-pointer">
              Mark all as read
            </button>
          </div>

          <div className="px-4 py-2 flex gap-3 text-[11px] text-slate-600 border-b border-slate-100">
            <span className="flex items-center gap-1"><UserPlus className="w-3 h-3" />{data.counts.requests} requests</span>
            <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{data.counts.messages} messages</span>
            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{data.counts.groups} group</span>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {data.items.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-8">No new notifications.</p>
            )}
            {data.items.map((item) => (
              <div key={`${item.type}-${item.id}`} className="px-4 py-3 border-b border-slate-100">
                {item.type === 'request' && (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {item.from && <img src={item.from.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />}
                      <p className="text-xs text-slate-800 truncate">
                        <span className="font-bold">{item.from?.name}</span> sent a friend request
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button type="button" onClick={() => respond(item.id, true)} aria-label="Accept" className="p-1.5 rounded-lg bg-purple-600 text-white cursor-pointer">
                        <Check className="w-3 h-3" />
                      </button>
                      <button type="button" onClick={() => respond(item.id, false)} aria-label="Decline" className="p-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {(item.type === 'message' || item.type === 'group') && (
                  <button type="button" onClick={() => openItem(item)} className="w-full text-left flex items-start gap-2 cursor-pointer">
                    {item.type === 'group' ? (
                      <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0"><Users className="w-4 h-4" /></span>
                    ) : (
                      item.from && <img src={item.from.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.type === 'group' ? item.name : item.from?.name}
                        {item.request && <span className="ml-1 text-[10px] text-amber-700">(message request)</span>}
                      </p>
                      <p className="text-[11px] text-slate-600 truncate">
                        {item.type === 'group' && item.from ? `${item.from.name}: ` : ''}
                        {item.text}
                      </p>
                    </div>
                    <span className="ml-auto text-[10px] font-bold bg-rose-500 text-white rounded-full px-1.5 py-0.5 shrink-0">{item.unread}</span>
                  </button>
                )}
              </div>
            ))}
          </div>

          {error && <p className="text-[11px] text-rose-600 px-4 py-2">{error}</p>}
        </div>
      )}
    </div>
  );
};
