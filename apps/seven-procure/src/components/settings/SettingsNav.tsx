'use client';

import { useSettingsStore } from '@/store/settings.store';
import { Icon } from '@/components/ui/Icon';

const GROUPS = [
  { label: 'PROCUREMENT CONFIGURATION', items: [
    { key: 'categories', label: 'Procurement Categories', icon: 'category' },
    { key: 'strategies', label: 'Auction Strategies', icon: 'gavel' },
    { key: 'businessunits', label: 'Business Units', icon: 'account_tree' },
    { key: 'expenditure', label: 'Expenditure Types', icon: 'payments' },
    { key: 'statuses', label: 'Project Statuses', icon: 'flag' },
  ] },
  { label: 'AUTOMATION', items: [
    { key: 'email', label: 'Email Rules', icon: 'mail' },
    { key: 'notifications', label: 'Notification Rules', icon: 'notifications' },
  ] },
  { label: 'CUSTOMIZATION', items: [
    { key: 'customfields', label: 'Custom Fields', icon: 'tune' },
    { key: 'materialtemplates', label: 'Material Templates', icon: 'table_chart' },
    { key: 'branding', label: 'Branding', icon: 'palette' },
  ] },
  { label: 'ACCESS', items: [
    { key: 'users', label: 'Users', icon: 'group' },
    { key: 'roles', label: 'Roles & Permissions', icon: 'admin_panel_settings' },
    { key: 'audit', label: 'Audit Logs', icon: 'history' },
  ] },
];

export function SettingsNav() {
  const { section, setSection } = useSettingsStore((s) => ({ section: s.section, setSection: s.setSection }));

  return (
    <div className="w-[220px] flex-shrink-0 flex flex-col gap-0.5">
      <h1 className="text-[22px] font-semibold text-ink mb-3.5">Settings</h1>
      {GROUPS.map((g) => (
        <div key={g.label}>
          <div className="font-semibold text-[10px] tracking-wide text-faint px-2 pt-3 pb-1">{g.label}</div>
          {g.items.map((it) => {
            const active = it.key === section;
            return (
              <div
                key={it.key}
                onClick={() => setSection(it.key)}
                className="flex items-center gap-2.5 px-2 py-[7px] rounded-md cursor-pointer hover:bg-white"
                style={{ background: active ? '#fff' : 'transparent', boxShadow: active ? '0 1px 2px rgba(63,74,88,.06)' : 'none' }}
              >
                <Icon name={it.icon} size={16} color={active ? '#F0522B' : '#5A6472'} />
                <span className="text-[12.5px]" style={{ fontWeight: active ? 600 : 500, color: active ? '#F0522B' : '#5A6472' }}>{it.label}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
