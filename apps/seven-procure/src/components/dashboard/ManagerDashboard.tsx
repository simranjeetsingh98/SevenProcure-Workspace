'use client';

import { KpiCard } from './KpiCard';
import { MonthlyBarsChart } from './MonthlyBarsChart';
import { SuccessRateRing } from './SuccessRateRing';
import { SavingsTrendChart } from './SavingsTrendChart';
import { CategoryDonut } from './CategoryDonut';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Icon } from '@/components/ui/Icon';
import { useProjects, useApproveProject, useRejectProject } from '@/hooks/useProjects';
import { useAuth } from '@/hooks/useAuth';
import { categoryLegend, clientDistribution, monthlyBars, recentActivity, teamLeaderboard } from '@/lib/mock-data';
import { fmtINR } from '@/lib/format';
import { daysOut, dueLabel } from '@/lib/procurement';

export function ManagerDashboard() {
  const { data: withMetaProjects } = useProjects();
  const { user } = useAuth();
  const approveProject = useApproveProject();
  const rejectProject = useRejectProject();
  const today = new Date('2026-07-21T00:00:00');

  const countBy = (st: string) => withMetaProjects.filter((p) => p.status === st).length;
  const total = withMetaProjects.length;
  const kAssigned = countBy('Assigned');
  const kLive = countBy('Live');
  const kCompleted = countBy('Completed');
  const kPending = countBy('Pending Review');
  const kOverdue = countBy('Overdue');
  const reverseSavings = withMetaProjects.filter((p) => p.auctionType === 'Reverse' && p.savings).reduce((a, p) => a + (p.savings ?? 0), 0);
  const forwardRevenue = withMetaProjects.filter((p) => p.auctionType === 'Forward' && p.revenue).reduce((a, p) => a + (p.revenue ?? 0), 0);

  const kpis = [
    { key: 'total', label: 'Total Projects', value: total, icon: 'folder_copy', tint: '#3F4A58', delta: '+12% vs last month', deltaColor: '#1E7F4C' },
    { key: 'assigned', label: 'Assigned', value: kAssigned, icon: 'assignment_ind', tint: '#5A6472', delta: '+8% vs last month', deltaColor: '#1E7F4C' },
    { key: 'live', label: 'Live Auctions', value: kLive, icon: 'bolt', tint: '#E91E7B', delta: '+25% vs last month', deltaColor: '#1E7F4C', pulse: true },
    { key: 'completed', label: 'Completed', value: kCompleted, icon: 'task_alt', tint: '#1E7F4C', delta: '+18% vs last month', deltaColor: '#1E7F4C' },
    { key: 'pending', label: 'Pending Review', value: kPending, icon: 'hourglass_top', tint: '#97650A', delta: '-5% vs last month', deltaColor: '#1E7F4C' },
    { key: 'overdue', label: 'Overdue', value: kOverdue, icon: 'error', tint: '#C23B2A', delta: '+2 vs last month', deltaColor: '#C23B2A' },
    { key: 'rsavings', label: 'Reverse Auction Savings', value: fmtINR(reverseSavings), icon: 'savings', tint: '#F0522B', delta: '+22% vs last month', deltaColor: '#1E7F4C' },
    { key: 'frevenue', label: 'Forward Auction Revenue', value: fmtINR(forwardRevenue), icon: 'payments', tint: '#FBC02D', delta: '+15% vs last month', deltaColor: '#1E7F4C' },
  ];

  const pendingApprovals = withMetaProjects.filter((p) => p.status === 'Pending Review');
  const upcomingDeadlines = withMetaProjects
    .filter((p) => ['Live', 'Assigned'].includes(p.status))
    .map((p) => ({ ...p, daysOut: daysOut(p.auctionDate, today) }))
    .filter((p) => p.daysOut >= 0)
    .sort((a, b) => a.daysOut - b.daysOut)
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display font-semibold text-[30px] text-ink mb-1">Good afternoon, {user?.name.split(' ')[0] ?? 'there'}</h1>
        <p className="text-[13.5px] text-muted">Tuesday, 21 July 2026 · Manager overview</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {kpis.map(({ key, ...k }) => (
          <KpiCard key={key} {...k} />
        ))}
      </div>

      <div className="grid grid-cols-[2fr_1fr] gap-4">
        <div className="bg-white border border-ink/[.08] rounded-2xl p-[22px]">
          <div className="font-semibold text-[14.5px] text-ink mb-5">Monthly Projects</div>
          <MonthlyBarsChart bars={monthlyBars} />
        </div>
        <div className="bg-white border border-ink/[.08] rounded-2xl p-[22px] flex flex-col items-center">
          <div className="font-semibold text-[14.5px] text-ink self-start mb-3">Auction Success Rate</div>
          <SuccessRateRing pct={92} />
          <div className="text-xs text-muted mt-2 text-center">of launched auctions close with a winning bid</div>
        </div>
      </div>

      <div className="grid grid-cols-[2fr_1fr] gap-4">
        <div className="bg-white border border-ink/[.08] rounded-2xl p-[22px]">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold text-[14.5px] text-ink">Savings Trend</div>
            <div className="font-semibold text-xs text-brand">₹132L cumulative</div>
          </div>
          <SavingsTrendChart />
        </div>
        <div className="bg-white border border-ink/[.08] rounded-2xl p-[22px]">
          <div className="font-semibold text-[14.5px] text-ink mb-3.5">Category Analysis</div>
          <CategoryDonut legend={categoryLegend} total={18} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-ink/[.08] rounded-2xl p-[22px]">
          <div className="font-semibold text-[14.5px] text-ink mb-4">Team Performance</div>
          <div className="flex flex-col gap-4">
            {teamLeaderboard.map((t) => (
              <div key={t.id} className="flex items-center gap-3">
                <Avatar initials={t.initials} color={t.color} size={28} fontSize={11} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between mb-1.5">
                    <span className="text-[13px] font-medium text-ink">{t.name}</span>
                    <span className="text-[12.5px] font-semibold text-ink">{t.count}</span>
                  </div>
                  <ProgressBar pct={t.barPct} />
                  <div className="text-[11px] text-muted mt-1">{t.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-ink/[.08] rounded-2xl p-[22px]">
          <div className="font-semibold text-[14.5px] text-ink mb-4">Client Distribution</div>
          <div className="flex flex-col gap-2.5">
            {clientDistribution.map((c) => (
              <div key={c.name} className="flex items-center gap-2.5">
                <span className="text-[12.5px] text-slate w-[120px] flex-shrink-0 whitespace-nowrap overflow-hidden text-ellipsis">{c.name}</span>
                <div className="flex-1">
                  <ProgressBar pct={c.pct} color="#3F4A58" height={8} />
                </div>
                <span className="text-[12.5px] font-semibold text-ink w-4 text-right">{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-4">
        <div className="bg-white border border-ink/[.08] rounded-2xl p-5">
          <div className="font-semibold text-[14.5px] text-ink mb-3.5">Pending Approvals</div>
          <div className="flex flex-col gap-2.5">
            {pendingApprovals.length === 0 && <div className="text-[13px] text-muted">Nothing pending review.</div>}
            {pendingApprovals.map((p) => (
              <div key={p.id} className="border border-ink/[.08] rounded-[10px] p-3">
                <div className="mb-2 min-w-0">
                  <div className="text-[13px] font-medium text-ink whitespace-nowrap overflow-hidden text-ellipsis">{p.name}</div>
                  <div className="text-[11.5px] text-muted">{p.pid} · {p.clientName}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approveProject.mutate(p.id)} className="flex-1 h-[30px] rounded-md border-none bg-brand hover:bg-brand-dark text-white font-semibold text-[11.5px]">
                    Approve
                  </button>
                  <button onClick={() => rejectProject.mutate(p.id)} className="flex-1 h-[30px] rounded-md border border-ink/[.16] bg-white text-slate font-semibold text-[11.5px] hover:bg-canvas">
                    Send back
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-ink/[.08] rounded-2xl p-5">
          <div className="font-semibold text-[14.5px] text-ink mb-3">Upcoming Deadlines</div>
          <div className="flex flex-col gap-2.5">
            {upcomingDeadlines.map((p) => (
              <div key={p.id} className="flex justify-between items-center gap-2">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium text-ink whitespace-nowrap overflow-hidden text-ellipsis">{p.name}</div>
                  <div className="text-[11px] text-muted">{p.clientName}</div>
                </div>
                <Badge bg="rgba(240,82,43,.1)" color="#F0522B">{dueLabel(p.daysOut)}</Badge>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-ink/[.08] rounded-2xl p-5">
          <div className="font-semibold text-[14.5px] text-ink mb-3">Recent Activity</div>
          <div className="flex flex-col gap-3">
            {recentActivity.map((a) => (
              <div key={a.id} className="flex gap-2.5 items-start">
                <Icon name={a.icon} size={15} color="#8A94A2" className="flex-shrink-0 mt-px" />
                <div className="min-w-0">
                  <div className="font-prose text-[12.5px] text-ink leading-snug">{a.text}</div>
                  <div className="text-[10.5px] text-faint mt-0.5">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
