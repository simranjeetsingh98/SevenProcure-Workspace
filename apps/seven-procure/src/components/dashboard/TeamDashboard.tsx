'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { KpiCard } from './KpiCard';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Icon } from '@/components/ui/Icon';
import { useProjects } from '@/hooks/useProjects';
import { useAuth } from '@/hooks/useAuth';
import { daysOut, dueLabel, statusStyle } from '@/lib/procurement';

export function TeamDashboard() {
  const router = useRouter();
  const { data: projects } = useProjects();
  const { user } = useAuth();
  const today = new Date('2026-07-21T00:00:00');

  const myProjects = useMemo(() => projects.filter((p) => p.assigneeId === user?.id), [projects, user]);
  const greetingName = user?.name.split(' ')[0] ?? 'there';

  const myKpis = [
    { key: 'projects', label: 'My Projects', value: myProjects.length, icon: 'folder_copy', tint: '#3F4A58' },
    { key: 'live', label: 'Live Auctions', value: myProjects.filter((p) => p.status === 'Live').length, icon: 'bolt', tint: '#E91E7B' },
    { key: 'completed', label: 'Completed', value: myProjects.filter((p) => p.status === 'Completed').length, icon: 'task_alt', tint: '#1E7F4C' },
    { key: 'overdue', label: 'Overdue', value: myProjects.filter((p) => p.status === 'Overdue').length, icon: 'error', tint: '#C23B2A' },
  ];

  const myTasks = [...myProjects].sort((a, b) => new Date(a.auctionDate).getTime() - new Date(b.auctionDate).getTime());
  const myUpcoming = myProjects
    .filter((p) => ['Live', 'Assigned'].includes(p.status))
    .map((p) => ({ ...p, daysOut: daysOut(p.auctionDate, today) }))
    .filter((p) => p.daysOut >= 0)
    .sort((a, b) => a.daysOut - b.daysOut)
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display font-semibold text-[30px] text-ink mb-1">Good afternoon, {greetingName}</h1>
        <p className="text-[13.5px] text-muted">Tuesday, 21 July 2026 · Your assigned work</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {myKpis.map(({ key, ...k }) => (
          <KpiCard key={key} {...k} />
        ))}
      </div>

      <div className="grid grid-cols-[2fr_1fr] gap-4 items-start">
        <div className="bg-white border border-ink/[.08] rounded-2xl p-5">
          <div className="font-semibold text-[14.5px] text-ink mb-3.5">My Tasks</div>
          <div className="flex flex-col gap-2.5">
            {myTasks.length === 0 && <div className="text-[13px] text-muted">No projects assigned yet.</div>}
            {myTasks.map((p) => {
              const st = statusStyle[p.status] ?? { bg: '#F7F5F1', color: '#5A6472' };
              return (
                <div
                  key={p.id}
                  onClick={() => router.push(`/projects/${p.id}`)}
                  className="border border-ink/[.08] rounded-[10px] p-3.5 cursor-pointer flex items-center gap-3.5 hover:bg-[#FAFAF8]"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[13.5px] font-medium text-ink whitespace-nowrap overflow-hidden text-ellipsis">{p.name}</span>
                      <Badge bg={st.bg} color={st.color} pulse={st.pulse}>{p.status}</Badge>
                    </div>
                    <div className="text-[11.5px] text-muted">{p.pid} · {p.clientName} · Auction {p.auctionLabel}</div>
                    <div className="mt-2 max-w-[240px]">
                      <ProgressBar pct={p.progress} />
                    </div>
                  </div>
                  <Icon name="chevron_right" size={18} color="#AEB4BE" className="flex-shrink-0" />
                </div>
              );
            })}
          </div>
        </div>
        <div className="bg-white border border-ink/[.08] rounded-2xl p-5">
          <div className="font-semibold text-[14.5px] text-ink mb-3">Upcoming Deadlines</div>
          <div className="flex flex-col gap-2.5">
            {myUpcoming.length === 0 && <div className="text-[13px] text-muted">Nothing due soon.</div>}
            {myUpcoming.map((p) => (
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
      </div>
    </div>
  );
}
