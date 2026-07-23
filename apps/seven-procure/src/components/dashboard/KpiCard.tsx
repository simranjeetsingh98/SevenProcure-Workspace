import { Icon } from '@/components/ui/Icon';

export function KpiCard({
  label,
  value,
  icon,
  tint,
  delta,
  deltaColor,
  pulse,
}: {
  label: string;
  value: string | number;
  icon: string;
  tint: string;
  delta?: string;
  deltaColor?: string;
  pulse?: boolean;
}) {
  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl px-5 py-[18px] flex flex-col gap-3" style={{ boxShadow: '0 1px 2px rgba(63,74,88,.05)' }}>
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[10.5px] tracking-wide text-muted uppercase">{label}</span>
        <div className="relative w-[30px] h-[30px] rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: tint }}>
          <Icon name={icon} size={16} color="#fff" />
          {pulse && <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-pink animate-pulseDot" />}
        </div>
      </div>
      <div className="font-display font-bold text-[30px] text-ink">{value}</div>
      {delta && <div className="text-xs font-medium" style={{ color: deltaColor }}>{delta}</div>}
    </div>
  );
}
