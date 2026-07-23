export function Icon({ name, size = 20, color, className = '' }: { name: string; size?: number; color?: string; className?: string }) {
  return (
    <span className={`msr ${className}`} style={{ fontSize: size, color }}>
      {name}
    </span>
  );
}
