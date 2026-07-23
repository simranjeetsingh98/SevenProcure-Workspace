'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useStrategies, useDeleteStrategy } from '@/hooks/useStrategies';
import { AddStrategyModal } from './AddStrategyModal';
import type { AuctionStrategy } from '@/types';

type StrategyWithId = AuctionStrategy & { id: string };

const th = 'text-left px-5 py-2.5 font-semibold text-[10.5px] text-muted uppercase whitespace-nowrap';

export function StrategiesTable() {
  const { data: auctionStrategies } = useStrategies();
  const deleteStrategy = useDeleteStrategy();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<StrategyWithId | null>(null);

  function openAdd() {
    setEditing(null);
    setOpen(true);
  }
  function openEdit(s: StrategyWithId) {
    setEditing(s);
    setOpen(true);
  }
  function handleDelete(s: StrategyWithId) {
    if (window.confirm(`Remove "${s.name}"? Projects already using it keep the name as plain text.`)) deleteStrategy.mutate(s.id);
  }

  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-ink/[.08]">
        <div className="font-semibold text-[15px] text-ink">Auction Strategies</div>
        <button onClick={openAdd} className="h-8 px-3 rounded-md border-none bg-brand text-white font-semibold text-xs">Add Strategy</button>
      </div>
      <AddStrategyModal open={open} onClose={() => setOpen(false)} editing={editing} />
      <table className="border-collapse w-full">
        <thead>
          <tr className="border-b border-ink/[.08]">
            <th className={th}>Strategy</th>
            <th className={th}>Format</th>
            <th className={th}>Direction</th>
            <th className={th}>Extension Rule</th>
            <th className={`${th} text-right`}>Usage</th>
            <th className={`${th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {auctionStrategies.map((a) => (
            <tr key={a.id} className="border-b border-ink/[.06]">
              <td className="px-5 py-2.5 font-semibold text-[13px] text-ink whitespace-nowrap">{a.name}</td>
              <td className="px-5 py-2.5 text-[12.5px] text-slate">{a.format}</td>
              <td className="px-5 py-2.5 text-[12.5px] text-slate">{a.direction}</td>
              <td className="px-5 py-2.5 text-[12.5px] text-slate">{a.extension}</td>
              <td className="px-5 py-2.5 text-right text-[12.5px] text-muted">{a.usage}</td>
              <td className="px-5 py-2.5">
                <div className="flex justify-end gap-2 text-faint">
                  <span onClick={() => openEdit(a)} className="cursor-pointer hover:text-brand"><Icon name="edit" size={16} /></span>
                  <span onClick={() => handleDelete(a)} className="cursor-pointer hover:text-danger"><Icon name="delete" size={16} /></span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
