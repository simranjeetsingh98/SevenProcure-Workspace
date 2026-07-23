export function FieldGrid({ title, fields }: { title: string; fields: { label: string; value: string }[] }) {
  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl p-6">
      <div className="font-semibold text-[14.5px] text-ink mb-[18px]">{title}</div>
      <div className="grid grid-cols-4 gap-x-4 gap-y-[22px]">
        {fields.map((f) => (
          <div key={f.label}>
            <div className="font-semibold text-[10.5px] tracking-wide text-muted uppercase mb-1.5">{f.label}</div>
            <div className="text-sm text-ink">{f.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
