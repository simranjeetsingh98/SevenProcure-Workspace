'use client';

import { useEffect, useState } from 'react';
import { useProjects } from '@/hooks/useProjects';
import { useAuth } from '@/hooks/useAuth';
import { useUiStore } from '@/store/ui.store';
import { ProjectFilters } from '@/components/projects/ProjectFilters';
import { BulkActionBar } from '@/components/projects/BulkActionBar';
import { ProjectsTable } from '@/components/projects/ProjectsTable';
import { Icon } from '@/components/ui/Icon';

const PAGE_SIZE = 25;

export default function ProjectsPage() {
  const filters = useUiStore((s) => s.filters);
  const { user } = useAuth();
  const [page, setPage] = useState(1);

  const { data: rows, total, totalPages, isFetching } = useProjects({
    ...filters,
    assigneeId: user?.role === 'team_member' ? user.id : undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  // Any filter change invalidates the current page number — always land back on page 1.
  useEffect(() => {
    setPage(1);
  }, [filters, user?.id]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink mb-1">Projects</h1>
          <p className="text-[13px] text-muted">{total} project{total === 1 ? '' : 's'}</p>
        </div>
      </div>

      <ProjectFilters filters={filters} />
      <BulkActionBar />
      <ProjectsTable rows={rows} />

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-[12.5px] text-muted">
            Page {page} of {totalPages} · {total} total
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || isFetching}
              className="h-8 px-3 rounded-md border border-ink/[.16] bg-white text-ink font-medium text-xs flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Icon name="chevron_left" size={16} />
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || isFetching}
              className="h-8 px-3 rounded-md border border-ink/[.16] bg-white text-ink font-medium text-xs flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
              <Icon name="chevron_right" size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
