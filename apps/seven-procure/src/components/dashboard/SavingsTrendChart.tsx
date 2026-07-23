const POINTS = [
  { x: 0, y: 116, m: 'Feb' },
  { x: 96, y: 103, m: 'Mar' },
  { x: 192, y: 87, m: 'Apr' },
  { x: 288, y: 66, m: 'May' },
  { x: 384, y: 45, m: 'Jun' },
  { x: 480, y: 26, m: 'Jul' },
];

export function SavingsTrendChart() {
  const line = POINTS.map((p) => `${p.x},${p.y}`).join(' L');
  const area = `M${line} L480,130 L0,130 Z`;
  return (
    <div>
      <svg width="100%" height="140" viewBox="0 0 480 140" preserveAspectRatio="none">
        <path d={area} fill="rgba(240,82,43,.10)" />
        <path d={`M${line}`} fill="none" stroke="#F0522B" strokeWidth="2.5" />
        {POINTS.map((p) => (
          <circle key={p.m} cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#F0522B" strokeWidth="2" />
        ))}
      </svg>
      <div className="flex justify-between px-0.5 mt-1">
        {POINTS.map((p) => (
          <span key={p.m} className="text-[11px] text-muted">
            {p.m}
          </span>
        ))}
      </div>
    </div>
  );
}
