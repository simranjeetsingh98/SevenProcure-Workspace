'use client';

import { useRouter } from 'next/navigation';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Icon } from '@/components/ui/Icon';
import { useUiStore } from '@/store/ui.store';
import { useDeleteProject } from '@/hooks/useProjects';
import { priorityColor, statusStyle, type ProjectWithMeta } from '@/lib/procurement';

const th = 'text-left px-3 py-2.5 font-semibold text-[10.5px] tracking-wide text-muted uppercase whitespace-nowrap';

export function ProjectsTable({ rows }: { rows: ProjectWithMeta[] }) {
  const router = useRouter();
  const { selectedProjectIds: selectedIds, toggleProjectSelect: toggleSelect } = useUiStore((s) => ({
    selectedProjectIds: s.selectedProjectIds,
    toggleProjectSelect: s.toggleProjectSelect,
  }));
  const deleteProject = useDeleteProject();

  function handleDelete(e: React.MouseEvent, p: ProjectWithMeta) {
    e.stopPropagation();
    if (window.confirm(`Delete "${p.name}" (${p.pid})? This cannot be undone.`)) {
      deleteProject.mutate(p.id);
    }
  }

  return (
    <div className="bg-white border border-ink/[.08] rounded-xl overflow-x-auto">
      <table className="border-collapse w-full min-w-[1450px]">
        <thead>
          <tr className="border-b border-ink/[.08]">
            <th className="w-9 px-3 py-2.5" />
            <th className={th}>Project</th>
            <th className={th}>Client</th>
            <th className={th}>Assigned</th>
            <th className={th}>Status</th>
            <th className={th}>Category</th>
            <th className={th}>Auction</th>
            <th className={th}>Strategy</th>
            <th className={th}>Start</th>
            <th className={th}>Auction Date</th>
            <th className={th}>Progress</th>
            <th className={th}>Priority</th>
            <th className={`${th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => {
            const st = statusStyle[p.status] ?? { bg: '#F7F5F1', color: '#5A6472' };
            const checked = selectedIds.includes(p.id);
            return (
              <tr
                key={p.id}
                onClick={() => router.push(`/projects/${p.id}`)}
                className="border-b border-ink/[.06] cursor-pointer hover:bg-[#FAFAF8]"
              >
                <td className="px-3 py-2.5" onClick={(e) => { e.stopPropagation(); toggleSelect(p.id); }}>
                  <input type="checkbox" checked={checked} onChange={() => toggleSelect(p.id)} className="accent-brand" onClick={(e) => e.stopPropagation()} />
                </td>
                <td className="px-3 py-2.5">
                  <div className="text-[13px] font-medium text-ink whitespace-nowrap">{p.name}</div>
                  <div className="text-[11px] text-muted">{p.pid}</div>
                </td>
                <td className="px-3 py-2.5 text-[12.5px] text-slate whitespace-nowrap">{p.clientName}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Avatar initials={p.assignee.initials} color={p.assignee.color} size={22} fontSize={9.5} />
                    <span className="text-[12.5px] text-slate whitespace-nowrap">{p.assignee.name}</span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <Badge bg={st.bg} color={st.color} pulse={st.pulse}>{p.status}</Badge>
                </td>
                <td className="px-3 py-2.5 text-[12.5px] text-slate whitespace-nowrap">{p.category}</td>
                <td className="px-3 py-2.5 text-[12.5px] font-medium text-ink whitespace-nowrap">{p.auctionType}</td>
                <td className="px-3 py-2.5 text-[12.5px] text-slate whitespace-nowrap">{p.strategy}</td>
                <td className="px-3 py-2.5 text-[12.5px] text-slate whitespace-nowrap">{p.startLabel}</td>
                <td className="px-3 py-2.5 text-[12.5px] text-slate whitespace-nowrap">{p.auctionLabel}</td>
                <td className="px-3 py-2.5 min-w-[90px]">
                  <ProgressBar pct={p.progress} color={p.status === 'Overdue' ? '#C23B2A' : '#F0522B'} />
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-[7px] h-[7px] rounded-full" style={{ background: priorityColor[p.priority] ?? '#8A94A2' }} />
                    <span className="text-[12.5px] text-slate whitespace-nowrap">{p.priority}</span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex justify-end text-faint">
                    <span onClick={(e) => handleDelete(e, p)} className="cursor-pointer hover:text-danger" title="Delete project">
                      <Icon name="delete" size={17} />
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={12} className="px-3 py-10 text-center text-sm text-muted">
                No projects match these filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
