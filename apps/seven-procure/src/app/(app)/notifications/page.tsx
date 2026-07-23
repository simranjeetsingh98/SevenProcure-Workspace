'use client';

import { Icon } from '@/components/ui/Icon';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '@/hooks/useNotifications';

export default function NotificationsPage() {
  const { data: notifications } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  return (
    <div className="flex flex-col gap-4 max-w-[720px]">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ink">Notifications</h1>
        <button
          onClick={() => markAllRead.mutate()}
          className="h-8 px-3 rounded-md border border-ink/[.16] bg-white text-slate font-medium text-xs"
        >
          Mark all as read
        </button>
      </div>
      <div className="bg-white border border-ink/[.08] rounded-2xl p-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => !n.read && markRead.mutate(n.id)}
            className="flex gap-3 p-3 rounded-lg hover:bg-[#FAFAF8] cursor-pointer"
            style={{ opacity: n.read ? 0.55 : 1 }}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: n.tint }}>
              <Icon name={n.icon} size={16} color="#fff" />
            </div>
            <div className="flex-1">
              <div className="text-[13px] text-ink leading-snug">{n.text}</div>
              <div className="text-[11px] text-faint mt-[3px]">{n.time}</div>
            </div>
            {!n.read && <div className="w-2 h-2 rounded-full bg-brand flex-shrink-0 mt-1.5" />}
          </div>
        ))}
        {notifications.length === 0 && <div className="text-center text-sm text-muted py-8">No notifications yet.</div>}
      </div>
    </div>
  );
}
