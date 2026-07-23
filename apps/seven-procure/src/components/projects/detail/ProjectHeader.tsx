'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { Badge } from '@/components/ui/Badge';
import { useApproveProject, useSendForReview, useEscalateProject } from '@/hooks/useProjects';
import { useCommercial } from '@/hooks/useCommercial';
import { priorityColor, statusStyle, type ProjectWithMeta } from '@/lib/procurement';
import { downloadProjectReport } from '@/lib/report';

function actionFor(status: string) {
  switch (status) {
    case 'Pending Review':
      return { show: true, label: 'Approve Completion', bg: '#F0522B', color: '#fff', border: 'none' };
    case 'Overdue':
      return { show: true, label: 'Escalate', bg: '#FCEAE8', color: '#C23B2A', border: '1px solid rgba(194,59,42,.3)' };
    case 'Completed':
      return { show: false, label: '', bg: '', color: '', border: '' };
    default:
      return { show: true, label: 'Send for Review', bg: '#fff', color: '#3F4A58', border: '1px solid rgba(63,74,88,.16)' };
  }
}

export function ProjectHeader({ project }: { project: ProjectWithMeta }) {
  const router = useRouter();
  const { data: commercialRows } = useCommercial(project.id);
  const approveProject = useApproveProject();
  const sendForReview = useSendForReview();
  const escalateProject = useEscalateProject();
  const st = statusStyle[project.status] ?? { bg: '#F7F5F1', color: '#5A6472' };
  const action = actionFor(project.status);
  const [downloading, setDownloading] = useState(false);

  function handleAction() {
    if (project.status === 'Pending Review') approveProject.mutate(project.id);
    else if (project.status === 'Overdue') escalateProject.mutate(project.id);
    else sendForReview.mutate(project.id);
  }

  async function handleDownloadReport() {
    setDownloading(true);
    try {
      await downloadProjectReport(project, commercialRows);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-col gap-[18px]">
      <div onClick={() => router.push('/projects')} className="flex items-center gap-1.5 text-muted text-[12.5px] font-medium cursor-pointer w-fit">
        <Icon name="arrow_back" size={16} />
        Back to Projects
      </div>
      <div className="flex items-start justify-between gap-5">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="text-xs text-muted">{project.pid}</span>
            <Badge bg={st.bg} color={st.color} pulse={st.pulse}>{project.status}</Badge>
            <div className="flex items-center gap-1.5">
              <div className="w-[7px] h-[7px] rounded-full" style={{ background: priorityColor[project.priority] ?? '#8A94A2' }} />
              <span className="text-[11.5px] text-muted">{project.priority} priority</span>
            </div>
          </div>
          <h1 className="font-display font-bold text-[30px] text-ink mb-1.5">{project.name}</h1>
          <p className="text-[13px] text-muted">{project.clientName} · {project.category} · {project.auctionType} Auction</p>
        </div>
        <div className="flex gap-2.5 flex-shrink-0">
          <button
            onClick={handleDownloadReport}
            disabled={downloading}
            className="h-9 px-3.5 rounded-lg border border-ink/[.16] bg-white text-ink font-medium text-[12.5px] flex items-center gap-1.5 disabled:opacity-50"
          >
            <Icon name="download" size={16} />
            {downloading ? 'Generating…' : 'Download Report'}
          </button>
          <button
            onClick={() => router.push(`/projects/${project.id}/edit`)}
            className="h-9 px-3.5 rounded-lg border border-ink/[.16] bg-white text-ink font-medium text-[12.5px]"
          >
            Edit
          </button>
          {action.show && (
            <button
              onClick={handleAction}
              className="h-9 px-3.5 rounded-lg font-semibold text-[12.5px]"
              style={{ background: action.bg, color: action.color, border: action.border }}
            >
              {action.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
