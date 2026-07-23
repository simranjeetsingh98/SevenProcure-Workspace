'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProjectDetail } from '@/hooks/useProjects';
import { useUsers } from '@/hooks/useUsers';
import { fmtDate, fmtINR } from '@/lib/format';
import { ProjectHeader } from '@/components/projects/detail/ProjectHeader';
import { Tabs } from '@/components/projects/detail/Tabs';
import { FieldGrid } from '@/components/projects/detail/FieldGrid';
import { CommercialTab } from '@/components/projects/detail/CommercialTab';
import { MaterialTab } from '@/components/projects/detail/MaterialTab';
import { AttachmentsTab } from '@/components/projects/detail/AttachmentsTab';
import { ActivityTab } from '@/components/projects/detail/ActivityTab';
import { CommentsTab } from '@/components/projects/detail/CommentsTab';

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();
  const { data: teamMembers } = useUsers();
  const { data: project, isLoading } = useProjectDetail(id);
  const [tab, setTab] = useState('general');

  if (isLoading) return null;

  if (!project) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-muted">
        <p className="text-sm">This project no longer exists.</p>
        <button onClick={() => router.push('/projects')} className="text-brand text-sm font-semibold">
          Back to Projects
        </button>
      </div>
    );
  }

  const isReverse = project.auctionType === 'Reverse';

  const owner = teamMembers.find((u) => u.id === (project.ownerId ?? 'u1'));

  const generalFields = [
    { label: 'Project Name', value: project.name },
    { label: 'Client', value: project.clientName },
    { label: 'Business Unit', value: project.businessUnit },
    { label: 'Project Owner', value: owner?.name ?? 'Simranjeet Singh' },
    { label: 'Assigned User', value: project.assignee.name },
    { label: 'Priority', value: project.priority },
    { label: 'Status', value: project.status },
    { label: 'RFQ Number', value: project.pid },
    { label: 'Start Date', value: project.startLabel },
    { label: 'Auction Date', value: project.auctionLabel },
    { label: 'Completion Date', value: project.completion ? fmtDate(project.completion) : '—' },
  ];

  const procurementFields = [
    { label: 'Procurement Category', value: project.category },
    { label: 'Expenditure Type', value: project.expenditureType },
    { label: 'Auction Type', value: `${project.auctionType} Auction` },
    { label: 'Auction Strategy', value: project.strategy },
    { label: 'Participants', value: `${project.participants} invited` },
    { label: 'Currency', value: 'INR (₹)' },
    isReverse
      ? { label: 'Addressable Spend', value: fmtINR(project.addressableSpend) }
      : { label: 'Benchmark Price', value: fmtINR(project.benchmarkPrice) },
  ];

  return (
    <div className="flex flex-col gap-[18px]">
      <ProjectHeader project={project} />
      <Tabs active={tab} onChange={setTab} />

      {tab === 'general' && <FieldGrid title="General" fields={generalFields} />}
      {tab === 'procurement' && <FieldGrid title="Procurement Information" fields={procurementFields} />}
      {tab === 'commercial' && <CommercialTab project={project} />}
      {tab === 'material' && <MaterialTab project={project} />}
      {tab === 'attachments' && <AttachmentsTab projectId={project.id} />}
      {tab === 'activity' && <ActivityTab project={project} />}
      {tab === 'comments' && <CommentsTab projectId={project.id} />}
    </div>
  );
}
