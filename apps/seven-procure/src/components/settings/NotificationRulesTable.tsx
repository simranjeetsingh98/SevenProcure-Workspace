'use client';

import { useNotificationRules, useToggleNotificationRule } from '@/hooks/useNotificationRules';

export function NotificationRulesTable() {
  const { data: notificationRules } = useNotificationRules();
  const toggleRule = useToggleNotificationRule();

  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-ink/[.08] font-semibold text-[15px] text-ink">Notification Rules</div>
      <table className="border-collapse w-full">
        <thead>
          <tr className="border-b border-ink/[.08]">
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Notify When</th>
            <th className="text-center px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Email</th>
            <th className="text-center px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">In-App</th>
          </tr>
        </thead>
        <tbody>
          {notificationRules.map((r) => (
            <tr key={r.event} className="border-b border-ink/[.06]">
              <td className="px-5 py-2.5 text-[13px] text-ink">{r.event}</td>
              <td className="px-5 py-2.5 text-center">
                <input type="checkbox" checked={r.email} onChange={() => toggleRule.mutate({ event: r.event, channel: 'email' })} className="accent-brand" />
              </td>
              <td className="px-5 py-2.5 text-center">
                <input type="checkbox" checked={r.inapp} onChange={() => toggleRule.mutate({ event: r.event, channel: 'inapp' })} className="accent-brand" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
