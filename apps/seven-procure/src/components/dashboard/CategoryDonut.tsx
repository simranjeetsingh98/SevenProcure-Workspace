export function CategoryDonut({ legend, total }: { legend: { name: string; count: number; color: string }[]; total: number }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const segments = legend.map((c) => {
    const len = (c.count / total) * circumference;
    const seg = { ...c, len, offset };
    offset += len;
    return seg;
  });

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative w-[120px] h-[120px] flex-shrink-0">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <g transform="rotate(-90 60 60)">
            {segments.map((s) => (
              <circle
                key={s.name}
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth="16"
                strokeDasharray={`${s.len} ${circumference - s.len}`}
                strokeDashoffset={-s.offset}
              />
            ))}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="font-display font-bold text-2xl text-ink">{total}</div>
          <div className="text-[10px] text-muted">projects</div>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 min-w-0">
        {legend.map((c) => (
          <div key={c.name} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: c.color }} />
            <span className="text-[11.5px] text-slate whitespace-nowrap overflow-hidden text-ellipsis">{c.name}</span>
            <span className="text-[11.5px] font-medium text-ink ml-auto">{c.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
