'use client';

import { useAuditLog } from '@/hooks/useAuditLog';

export function AuditLogTable() {
  const { data: auditRows } = useAuditLog();
  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-ink/[.08] font-semibold text-[15px] text-ink">Audit Log</div>
      <table className="border-collapse w-full">
        <thead>
          <tr className="border-b border-ink/[.08]">
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Time</th>
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">User</th>
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Action</th>
            <th className="text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase">Entity</th>
          </tr>
        </thead>
        <tbody>
          {auditRows.map((a, i) => (
            <tr key={i} className="border-b border-ink/[.06]">
              <td className="px-5 py-2.5 text-xs text-muted whitespace-nowrap">{a.time}</td>
              <td className="px-5 py-2.5 font-medium text-[12.5px] text-ink">{a.user}</td>
              <td className="px-5 py-2.5 text-[12.5px] text-slate">{a.action}</td>
              <td className="px-5 py-2.5 text-[12.5px] text-brand">{a.entity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
