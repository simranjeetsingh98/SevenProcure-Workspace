'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { Avatar } from '@/components/ui/Avatar';
import { useProjects } from '@/hooks/useProjects';
import { useClients, useDeleteClient } from '@/hooks/useClients';
import { useUiStore } from '@/store/ui.store';
import { buildClientStats } from '@/lib/procurement';
import { AddClientModal } from '@/components/directory/AddClientModal';
import type { Client } from '@/types';

export default function ClientsPage() {
  const router = useRouter();
  const { data: projects } = useProjects();
  const { data: clients } = useClients();
  const deleteClient = useDeleteClient();
  const setClientFilter = useUiStore((s) => s.setClientFilter);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);

  const clientRows = useMemo(() => buildClientStats(projects, clients), [projects, clients]);

  function openAdd() {
    setEditing(null);
    setOpen(true);
  }
  function openEdit(c: Client, e: React.MouseEvent) {
    e.stopPropagation();
    setEditing(c);
    setOpen(true);
  }
  function handleDelete(c: Client, e: React.MouseEvent) {
    e.stopPropagation();
    if (window.confirm(`Remove ${c.name}? Projects referencing this client will keep the old name as plain text.`)) {
      deleteClient.mutate(c.id, {
        onError: (err) => alert(err instanceof Error ? err.message : 'Could not delete client.'),
      });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ink">Clients</h1>
        <button onClick={openAdd} className="h-9 px-3.5 rounded-lg border-none bg-brand text-white font-semibold text-[12.5px] flex items-center gap-1.5">
          <Icon name="add" size={16} />
          Add Client
        </button>
      </div>
      <AddClientModal open={open} onClose={() => setOpen(false)} editing={editing} />
      <div className="grid grid-cols-4 gap-4">
        {clientRows.map((c) => (
          <div
            key={c.id}
            onClick={() => {
              setClientFilter(c.id);
              router.push('/projects');
            }}
            className="relative bg-white border border-ink/[.08] rounded-2xl p-5 cursor-pointer flex flex-col gap-3.5 hover:shadow-[0_4px_16px_rgba(63,74,88,.1)] transition-shadow group"
          >
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <div onClick={(e) => openEdit(c, e)} className="w-7 h-7 rounded-md bg-canvas flex items-center justify-center text-slate hover:text-brand">
                <Icon name="edit" size={15} />
              </div>
              <div onClick={(e) => handleDelete(c, e)} className="w-7 h-7 rounded-md bg-canvas flex items-center justify-center text-slate hover:text-danger">
                <Icon name="delete" size={15} />
              </div>
            </div>
            <Avatar initials={c.initials} color={c.color} size={40} fontSize={14} />
            <div>
              <div className="font-semibold text-[15px] text-ink">{c.name}</div>
              <div className="text-xs text-muted mt-0.5">{c.count} projects</div>
            </div>
            <div className="flex justify-between border-t border-ink/[.06] pt-3">
              <div>
                <div className="text-[10.5px] text-muted uppercase tracking-wide">Savings</div>
                <div className="text-[13px] font-semibold text-success mt-0.5">{c.savingsLabel}</div>
              </div>
              <div>
                <div className="text-[10.5px] text-muted uppercase tracking-wide">Revenue</div>
                <div className="text-[13px] font-semibold text-ink mt-0.5">{c.revenueLabel}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
