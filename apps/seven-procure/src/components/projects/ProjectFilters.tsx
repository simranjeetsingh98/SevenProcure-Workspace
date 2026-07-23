'use client';

import { Icon } from '@/components/ui/Icon';
import { CATEGORY_OPTIONS, STATUS_OPTIONS, type ProjectFilters as Filters } from '@/types';
import { useUiStore } from '@/store/ui.store';
import { useClients } from '@/hooks/useClients';

const selectClass =
  "h-9 rounded-lg border border-ink/[.14] bg-white text-ink text-[12.5px] px-3 pr-6 appearance-none cursor-pointer bg-no-repeat";

export function ProjectFilters({ filters }: { filters: Filters }) {
  const setFilter = useUiStore((s) => s.setFilter);
  const { data: clients } = useClients();

  return (
    <div className="bg-white border border-ink/[.08] rounded-xl px-4 py-3.5 flex items-center gap-2.5 flex-wrap">
      <div className="flex items-center gap-2 h-9 rounded-lg bg-canvas px-3 flex-1 min-w-[200px]">
        <Icon name="search" size={17} color="#8A94A2" />
        <input
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
          placeholder="Search by name, RFQ number or client…"
          className="border-none bg-transparent flex-1 text-[13px] text-ink h-full"
        />
      </div>
      <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)} className={selectClass}>
        <option value="all">All statuses</option>
        {STATUS_OPTIONS.map((st) => (
          <option key={st} value={st}>{st}</option>
        ))}
      </select>
      <select value={filters.client} onChange={(e) => setFilter('client', e.target.value)} className={selectClass}>
        <option value="all">All clients</option>
        {clients.map((cl) => (
          <option key={cl.id} value={cl.id}>{cl.name}</option>
        ))}
      </select>
      <select value={filters.category} onChange={(e) => setFilter('category', e.target.value)} className={selectClass}>
        <option value="all">All categories</option>
        {CATEGORY_OPTIONS.map((cat) => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>
      <select value={filters.auctionType} onChange={(e) => setFilter('auctionType', e.target.value)} className={selectClass}>
        <option value="all">Reverse &amp; Forward</option>
        <option value="Reverse">Reverse</option>
        <option value="Forward">Forward</option>
      </select>
    </div>
  );
}
