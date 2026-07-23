const TABS = [
  { key: 'general', label: 'General' },
  { key: 'procurement', label: 'Procurement Info' },
  { key: 'commercial', label: 'Commercial Analysis' },
  { key: 'material', label: 'Material Upload' },
  { key: 'attachments', label: 'Attachments' },
  { key: 'activity', label: 'Activity' },
  { key: 'comments', label: 'Comments' },
];

export function Tabs({ active, onChange }: { active: string; onChange: (key: string) => void }) {
  return (
    <div className="flex gap-1 border-b border-ink/10">
      {TABS.map((t) => {
        const isActive = t.key === active;
        return (
          <div
            key={t.key}
            onClick={() => onChange(t.key)}
            className="px-3.5 py-2.5 text-[13px] cursor-pointer whitespace-nowrap border-b-2"
            style={{ fontWeight: isActive ? 600 : 500, color: isActive ? '#F0522B' : '#8A94A2', borderColor: isActive ? '#F0522B' : 'transparent' }}
          >
            {t.label}
          </div>
        );
      })}
    </div>
  );
}
