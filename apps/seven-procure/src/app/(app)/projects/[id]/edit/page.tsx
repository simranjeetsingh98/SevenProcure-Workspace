'use client';

import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { ProjectForm } from '@/components/projects/ProjectForm';
import { useProjectDetail } from '@/hooks/useProjects';

export default function EditProjectPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { data: project, isLoading } = useProjectDetail(params.id);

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

  return (
    <div className="flex flex-col gap-[18px]">
      <div onClick={() => router.push(`/projects/${project.id}`)} className="flex items-center gap-1.5 text-muted text-[12.5px] font-medium cursor-pointer w-fit">
        <Icon name="arrow_back" size={16} />
        Back to Project
      </div>
      <div>
        <h1 className="font-display font-bold text-[30px] text-ink mb-1">Edit Project</h1>
        <p className="text-[13px] text-muted">{project.pid} · {project.name}</p>
      </div>
      <ProjectForm mode="edit" project={project} />
    </div>
  );
}
