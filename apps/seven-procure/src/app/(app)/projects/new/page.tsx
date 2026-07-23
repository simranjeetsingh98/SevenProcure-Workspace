'use client';

import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { ProjectForm } from '@/components/projects/ProjectForm';

export default function NewProjectPage() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-[18px]">
      <div onClick={() => router.push('/projects')} className="flex items-center gap-1.5 text-muted text-[12.5px] font-medium cursor-pointer w-fit">
        <Icon name="arrow_back" size={16} />
        Back to Projects
      </div>
      <div>
        <h1 className="font-display font-bold text-[30px] text-ink mb-1">New Project</h1>
        <p className="text-[13px] text-muted">Creates a project with status Assigned, ready for your team to pick up.</p>
      </div>
      <ProjectForm mode="create" />
    </div>
  );
}
