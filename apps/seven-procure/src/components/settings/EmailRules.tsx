'use client';

import { Icon } from '@/components/ui/Icon';
import { useEmailRules, useToggleEmailRule } from '@/hooks/useEmailRules';

export function EmailRules() {
  const { data: emailRules } = useEmailRules();
  const toggleRule = useToggleEmailRule();

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white border border-ink/[.08] rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-[10px] bg-successBg flex items-center justify-center">
            <Icon name="mail" size={20} color="#1E7F4C" />
          </div>
          <div>
            <div className="font-semibold text-sm text-ink">procurement@sevenprocure.com</div>
            <div className="text-xs text-success mt-0.5">● Connected · syncing every 2 minutes</div>
          </div>
        </div>
        <button className="h-8 px-3 rounded-md border border-ink/[.16] bg-white text-slate font-medium text-xs">Reconnect</button>
      </div>
      <div className="bg-white border border-ink/[.08] rounded-2xl p-5">
        <div className="font-semibold text-sm text-ink mb-3">Parsing Rules</div>
        <div className="flex flex-col gap-2.5">
          {emailRules.map((r, i) => (
            <div key={r.key} className={`flex justify-between py-2.5 ${i < emailRules.length - 1 ? 'border-b border-ink/[.06]' : ''}`}>
              <span className="text-[13px] text-ink">{r.label}</span>
              <input type="checkbox" checked={r.checked} onChange={() => toggleRule.mutate(r.key)} className="accent-brand" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
