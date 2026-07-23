'use client';

import { useMemo } from 'react';
import { useProjects } from '@/hooks/useProjects';
import { useClients } from '@/hooks/useClients';
import { useUsers } from '@/hooks/useUsers';
import { buildClientStats, type ProjectWithMeta } from '@/lib/procurement';
import { fmtINR } from '@/lib/format';
import { categoryLegend, reportCardsMeta, teamLeaderboard } from '@/lib/mock-data';
import { Icon } from '@/components/ui/Icon';
import { downloadCSV, printReport } from '@/lib/export';

function reportRows(title: string, projects: ProjectWithMeta[], clientStats: ReturnType<typeof buildClientStats>): Record<string, string | number>[] {
  switch (title) {
    case 'Savings Report':
      return projects
        .filter((p) => p.auctionType === 'Reverse' && p.savings)
        .map((p) => ({ RFQ: p.pid, Project: p.name, Client: p.clientName, Savings: fmtINR(p.savings), 'Savings %': `${p.savingsPct ?? ''}%` }));
    case 'Revenue Report':
      return projects
        .filter((p) => p.auctionType === 'Forward' && p.revenue)
        .map((p) => ({ RFQ: p.pid, Project: p.name, Client: p.clientName, Revenue: fmtINR(p.revenue) }));
    case 'Project Performance':
      return projects.map((p) => ({ RFQ: p.pid, Project: p.name, Status: p.status, Progress: `${p.progress}%`, Category: p.category }));
    case 'Client Analysis':
      return clientStats.map((c) => ({ Client: c.name, Projects: c.count, Savings: c.savingsLabel, Revenue: c.revenueLabel }));
    case 'Category Analysis':
      return categoryLegend.map((c) => ({ Category: c.name, Projects: c.count }));
    case 'Auction Analytics':
      return projects.map((p) => ({ RFQ: p.pid, Project: p.name, Type: p.auctionType, Strategy: p.strategy, Status: p.status }));
    case 'Team Performance':
      return teamLeaderboard.map((t) => ({ Member: t.name, Projects: t.count, Summary: t.sub }));
    default:
      return [];
  }
}

export default function ReportsPage() {
  const { data: all } = useProjects();
  const { data: clients } = useClients();
  const { data: teamMembers } = useUsers();
  const clientStats = useMemo(() => buildClientStats(all, clients), [all, clients]);

  const reverseSavings = all.filter((p) => p.auctionType === 'Reverse' && p.savings).reduce((a, p) => a + (p.savings ?? 0), 0);
  const forwardRevenue = all.filter((p) => p.auctionType === 'Forward' && p.revenue).reduce((a, p) => a + (p.revenue ?? 0), 0);

  const stats: Record<string, string | number> = {
    'Savings Report': fmtINR(reverseSavings),
    'Revenue Report': fmtINR(forwardRevenue),
    'Project Performance': all.length,
    'Client Analysis': clients.length,
    'Category Analysis': '8',
    'Auction Analytics': '92%',
    'Team Performance': teamMembers.length - 1,
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-ink">Reports</h1>
      <div className="grid grid-cols-3 gap-4">
        {reportCardsMeta.map((r) => {
          const rows = reportRows(r.title, all, clientStats);
          return (
            <div key={r.title} className="bg-white border border-ink/[.08] rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-[9px] flex items-center justify-center" style={{ background: r.tint }}>
                  <Icon name={r.icon} size={18} color="#fff" />
                </div>
                <span className="font-display font-bold text-xl text-ink">{stats[r.title]}</span>
              </div>
              <div>
                <div className="font-semibold text-sm text-ink">{r.title}</div>
                <div className="text-xs text-muted mt-[3px]">{r.desc}</div>
              </div>
              <div className="flex gap-2 mt-1">
                <button
                  onClick={() => downloadCSV(r.title, rows)}
                  disabled={rows.length === 0}
                  className="h-7 px-2.5 rounded-md border border-ink/[.14] bg-white text-slate font-medium text-[11px] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Excel
                </button>
                <button
                  onClick={() => printReport(r.title, rows)}
                  disabled={rows.length === 0}
                  className="h-7 px-2.5 rounded-md border border-ink/[.14] bg-white text-slate font-medium text-[11px] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  PDF
                </button>
                <button
                  title="Connect Power BI from Settings → Integrations"
                  disabled
                  className="h-7 px-2.5 rounded-md border border-ink/[.14] bg-white text-faint font-medium text-[11px] opacity-40 cursor-not-allowed"
                >
                  Power BI
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
