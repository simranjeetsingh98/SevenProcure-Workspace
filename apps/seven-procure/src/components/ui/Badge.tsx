export function Badge({ children, bg, color, pulse }: { children: React.ReactNode; bg: string; color: string; pulse?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 font-semibold text-[11px] rounded-full px-2.5 py-[3px] whitespace-nowrap"
      style={{ background: bg, color }}
    >
      {pulse && <span className="w-1.5 h-1.5 rounded-full animate-pulseDot" style={{ background: color }} />}
      {children}
    </span>
  );
}
