'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { useProjects } from '@/hooks/useProjects';

export function Header() {
  const router = useRouter();
  const { data: projects } = useProjects();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return projects.filter((p) => p.name.toLowerCase().includes(q) || p.pid.toLowerCase().includes(q) || p.clientName.toLowerCase().includes(q)).slice(0, 6);
  }, [query, projects]);

  return (
    <header className="h-16 flex-shrink-0 bg-white border-b border-ink/[.08] flex items-center justify-between px-6 gap-5 relative z-[1]" style={{ boxShadow: '0 1px 0 rgba(63,74,88,.02), 0 2px 8px rgba(63,74,88,.02)' }}>
      <div className="relative flex-1 max-w-[420px]">
        <div className="flex items-center gap-2 h-[38px] rounded-lg bg-canvas px-3">
          <Icon name="search" size={18} color="#8A94A2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="Search projects, clients, vendors…"
            className="border-none bg-transparent flex-1 text-[13.5px] text-ink h-full"
          />
          <span className="font-medium text-[11px] text-faint border border-ink/[.14] rounded px-1.5 py-px">⌘K</span>
        </div>
        {focused && results.length > 0 && (
          <div className="absolute top-11 left-0 right-0 bg-white border border-ink/10 rounded-[10px] p-1.5 z-30" style={{ boxShadow: '0 12px 28px rgba(63,74,88,.14)' }}>
            {results.map((r) => (
              <div
                key={r.id}
                onMouseDown={() => router.push(`/projects/${r.id}`)}
                className="px-2.5 py-[9px] rounded-md cursor-pointer hover:bg-canvas"
              >
                <div className="text-[13px] font-medium text-ink whitespace-nowrap overflow-hidden text-ellipsis">{r.name}</div>
                <div className="text-[11.5px] text-muted">{r.pid} · {r.clientName}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-3.5">
        <button
          onClick={() => router.push('/projects/new')}
          className="h-[38px] px-4 rounded-lg border-none bg-brand hover:bg-brand-dark text-white font-semibold text-[13px] flex items-center gap-2 transition-colors"
        >
          <Icon name="add" size={17} />
          New Project
        </button>
        <div
          onClick={() => router.push('/notifications')}
          className="relative w-[38px] h-[38px] rounded-lg flex items-center justify-center cursor-pointer hover:bg-canvas"
        >
          <Icon name="notifications" size={21} color="#5A6472" />
          <div className="absolute top-2 right-2 w-[7px] h-[7px] rounded-full bg-brand" />
        </div>
      </div>
    </header>
  );
}
