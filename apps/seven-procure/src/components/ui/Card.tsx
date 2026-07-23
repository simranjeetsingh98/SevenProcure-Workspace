import clsx from 'clsx';

export function Card({ children, className = '', padding = 'p-5' }: { children: React.ReactNode; className?: string; padding?: string }) {
  return <div className={clsx('bg-white border border-ink/[.08] rounded-2xl', padding, className)}>{children}</div>;
}
