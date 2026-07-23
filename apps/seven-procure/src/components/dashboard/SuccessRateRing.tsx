export function SuccessRateRing({ pct }: { pct: number }) {
  const r = 58;
  const circumference = 2 * Math.PI * r;
  const filled = (pct / 100) * circumference;
  return (
    <div className="relative w-[140px] h-[140px]">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#F7F5F1" strokeWidth="14" />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="#F0522B"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference - filled}`}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="font-display font-bold text-[30px] text-ink">{pct}%</div>
      </div>
    </div>
  );
}
