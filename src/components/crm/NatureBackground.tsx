import { useMemo } from "react";
import { cn } from "@/lib/utils";

function Leaf({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.82 0.17 135)" />
          <stop offset="1" stopColor="oklch(0.55 0.13 160)" />
        </linearGradient>
      </defs>
      <path d="M20 2C8 10 4 24 20 38 36 24 32 10 20 2Z" fill="url(#lg)" />
      <path d="M20 6V36" stroke="oklch(1 0 0 / 45%)" strokeWidth="1.2" />
    </svg>
  );
}

/** Soft 3D blobs and slowly falling leaves behind every page. */
export function NatureBackground({ leaves = 10, className }: { leaves?: number; className?: string }) {
  const items = useMemo(
    () => Array.from({ length: leaves }, (_, i) => ({
      left: (i * 97) % 100,
      size: 14 + ((i * 37) % 18),
      dur: 14 + ((i * 53) % 14),
      delay: -((i * 31) % 20),
      drift: ((i % 2 ? 1 : -1) * (40 + ((i * 17) % 80))) + "px",
    })),
    [leaves],
  );
  return (
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 -z-10 overflow-hidden", className)}>
      <div className="absolute -left-24 -top-24 size-96 rounded-full bg-[radial-gradient(circle_at_35%_30%,oklch(0.9_0.1_140/0.7),oklch(0.7_0.12_160/0.15)_60%,transparent_70%)] blur-2xl animate-float" />
      <div className="absolute -right-32 top-1/3 size-[28rem] rounded-full bg-[radial-gradient(circle_at_35%_30%,oklch(0.85_0.09_175/0.55),transparent_65%)] blur-2xl animate-float [animation-delay:-3s]" />
      <div className="absolute -bottom-40 left-1/4 size-[30rem] rounded-full bg-[radial-gradient(circle_at_40%_30%,oklch(0.88_0.12_130/0.45),transparent_65%)] blur-3xl" />
      {items.map((l, i) => (
        <Leaf
          key={i}
          className="absolute top-0 opacity-0 drop-shadow-md"
          style={{ left: `${l.left}%`, width: l.size, height: l.size, animation: `leaf-fall ${l.dur}s linear ${l.delay}s infinite`, ["--drift" as string]: l.drift }}
        />
      ))}
    </div>
  );
}
