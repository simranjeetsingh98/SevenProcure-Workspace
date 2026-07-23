import { Icon } from '@/components/ui/Icon';
import { buildTimeline, type ProjectWithMeta } from '@/lib/procurement';

export function ActivityTab({ project }: { project: ProjectWithMeta }) {
  const steps = buildTimeline(project);
  return (
    <div className="bg-white border border-ink/[.08] rounded-2xl px-[30px] py-[26px]">
      <div className="flex flex-col">
        {steps.map((step, i) => (
          <div key={step.label} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: step.dotBg }}>
                <Icon name={step.icon} size={16} color={step.dotColor} />
              </div>
              {i < steps.length - 1 && <div className="w-0.5 flex-1 bg-ink/10 min-h-[24px]" />}
            </div>
            <div className="pb-6">
              <div className="font-semibold text-[13.5px]" style={{ color: step.textColor }}>{step.label}</div>
              <div className="text-xs text-muted mt-0.5">{step.actor}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
