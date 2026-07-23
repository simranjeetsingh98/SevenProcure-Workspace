import Image from 'next/image';

const PALETTE = ['#F0522B', '#E91E7B', '#F7941E', '#FBC02D', '#3F4A58', '#F7F5F1'];

export function Branding() {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white border border-ink/[.08] rounded-2xl p-6">
        <div className="font-semibold text-sm text-ink mb-3.5">Logo</div>
        <Image src="/assets/seven-procure-logo.png" alt="Seven Procure" width={180} height={44} className="h-11 w-auto object-contain" />
      </div>
      <div className="bg-white border border-ink/[.08] rounded-2xl p-6">
        <div className="font-semibold text-sm text-ink mb-3.5">Palette</div>
        <div className="flex gap-2.5">
          {PALETTE.map((c) => (
            <div key={c} className="w-16 h-16 rounded-[10px]" style={{ background: c, border: c === '#F7F5F1' ? '1px solid rgba(63,74,88,.1)' : undefined }} />
          ))}
        </div>
      </div>
      <div className="bg-white border border-ink/[.08] rounded-2xl p-6">
        <div className="font-semibold text-sm text-ink mb-3.5">Typography</div>
        <div className="font-display font-semibold text-[28px] text-ink">Cormorant Garamond — Display</div>
        <div className="font-prose text-base text-ink mt-2">EB Garamond — Body &amp; prose</div>
        <div className="font-sans font-medium text-sm text-ink mt-2">JOST — UI, LABELS &amp; DATA</div>
      </div>
    </div>
  );
}
