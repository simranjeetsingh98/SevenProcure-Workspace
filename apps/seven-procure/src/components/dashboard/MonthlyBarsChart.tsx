export function MonthlyBarsChart({ bars }: { bars: { m: string; v: number; h: number }[] }) {
  return (
    <div className="flex items-end gap-5 h-[140px] px-1.5">
      {bars.map((b) => (
        <div key={b.m} className="flex flex-col items-center gap-2 flex-1">
          <span className="text-xs font-medium text-slate">{b.v}</span>
          <div className="w-[34px] rounded-t-md rounded-b-[3px] bg-ink" style={{ height: b.h }} />
          <span className="text-[11.5px] text-muted">{b.m}</span>
        </div>
      ))}
    </div>
  );
}
