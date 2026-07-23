export function Avatar({ initials, color, size = 32, fontSize = 12 }: { initials: string; color: string; size?: number; fontSize?: number }) {
  return (
    <div
      className="rounded-full text-white flex items-center justify-center font-semibold flex-shrink-0"
      style={{ width: size, height: size, background: color, fontSize }}
    >
      {initials}
    </div>
  );
}
