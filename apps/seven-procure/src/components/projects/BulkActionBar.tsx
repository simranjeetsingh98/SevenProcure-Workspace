'use client';

import { useState } from 'react';
import { useUiStore } from '@/store/ui.store';
import { useProjects, useBulkProjectAction } from '@/hooks/useProjects';
import { useUsers } from '@/hooks/useUsers';
import { downloadCSV } from '@/lib/export';
import { STATUS_OPTIONS } from '@/types';
import { Icon } from '@/components/ui/Icon';

const ghostBtn = 'h-[30px] px-3 rounded-md border border-white/25 bg-transparent text-white font-medium text-xs cursor-pointer flex items-center gap-1.5';

export function BulkActionBar() {
  const { selectedProjectIds: selectedIds, clearProjectSelection: clearSelection } = useUiStore((s) => ({
    selectedProjectIds: s.selectedProjectIds,
    clearProjectSelection: s.clearProjectSelection,
  }));
  const { data: projects } = useProjects();
  const { data: teamMembers } = useUsers();
  const bulkAction = useBulkProjectAction();
  const [assignOpen, setAssignOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  if (selectedIds.length === 0) return null;

  function exportSelected() {
    const rows = projects
      .filter((p) => selectedIds.includes(p.id))
      .map((p) => ({
        RFQ: p.pid,
        Project: p.name,
        Client: p.clientName,
        Assigned: p.assignee.name,
        Status: p.status,
        Category: p.category,
        Auction: p.auctionType,
        Strategy: p.strategy,
        Start: p.startLabel,
        'Auction Date': p.auctionLabel,
        Progress: `${p.progress}%`,
        Priority: p.priority,
      }));
    downloadCSV('projects-export', rows);
  }

  function afterAction() {
    clearSelection();
  }

  return (
    <div className="bg-ink rounded-[10px] px-4 py-2.5 flex items-center gap-4">
      <span className="text-[13px] font-medium text-white">{selectedIds.length} selected</span>
      <div className="flex gap-2 ml-auto">
        <div className="relative">
          <button onClick={() => { setAssignOpen((v) => !v); setStatusOpen(false); }} className={ghostBtn}>
            Assign
            <Icon name="expand_more" size={14} />
          </button>
          {assignOpen && (
            <div className="absolute top-9 right-0 w-52 bg-white rounded-lg border border-ink/10 p-1.5 z-20" style={{ boxShadow: '0 12px 28px rgba(63,74,88,.18)' }}>
              {teamMembers.map((u) => (
                <div
                  key={u.id}
                  onClick={() => { bulkAction.mutate({ ids: selectedIds, action: 'assign', assigneeId: u.id }, { onSuccess: afterAction }); setAssignOpen(false); }}
                  className="px-2.5 py-2 rounded-md text-[13px] text-ink cursor-pointer hover:bg-canvas"
                >
                  {u.name}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="relative">
          <button onClick={() => { setStatusOpen((v) => !v); setAssignOpen(false); }} className={ghostBtn}>
            Change Status
            <Icon name="expand_more" size={14} />
          </button>
          {statusOpen && (
            <div className="absolute top-9 right-0 w-44 bg-white rounded-lg border border-ink/10 p-1.5 z-20" style={{ boxShadow: '0 12px 28px rgba(63,74,88,.18)' }}>
              {STATUS_OPTIONS.map((st) => (
                <div
                  key={st}
                  onClick={() => { bulkAction.mutate({ ids: selectedIds, action: 'setStatus', status: st }, { onSuccess: afterAction }); setStatusOpen(false); }}
                  className="px-2.5 py-2 rounded-md text-[13px] text-ink cursor-pointer hover:bg-canvas"
                >
                  {st}
                </div>
              ))}
            </div>
          )}
        </div>
        <button onClick={exportSelected} className={ghostBtn}>Export</button>
        <button onClick={() => bulkAction.mutate({ ids: selectedIds, action: 'archive' }, { onSuccess: afterAction })} className={ghostBtn}>Archive</button>
        <button
          onClick={() => bulkAction.mutate({ ids: selectedIds, action: 'delete' }, { onSuccess: afterAction })}
          className="h-[30px] px-3 rounded-md border-none bg-danger text-white font-medium text-xs cursor-pointer"
        >
          Delete
        </button>
        <button onClick={clearSelection} className="h-[30px] px-3 rounded-md border-none bg-transparent text-white/60 font-medium text-xs cursor-pointer">
          Clear
        </button>
      </div>
    </div>
  );
}
