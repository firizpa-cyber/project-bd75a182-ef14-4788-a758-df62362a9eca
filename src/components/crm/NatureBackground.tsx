import { useMemo } from "react";
import { cn } from "@/lib/utils";
import fern from "@/assets/nature/fern.webp";

export function NatureBackground({ leaves = 10, className }: { leaves?: number; className?: string }) {
  const items = useMemo(
    () => Array.from({ length: leaves }, (_, i) => ({
      left: (i * 97 + 4) % 100,
      size: 24 + ((i * 37) % 30),
      dur: 18 + ((i * 53) % 14),
      delay: -((i * 31) % 25),
      drift: `${(i % 2 ? 1 : -1) * (40 + ((i * 17) % 80))}px`,
    })),
    [leaves],
  );
  return (
    <div aria-hidden className={cn("nature-background pointer-events-none fixed inset-0 -z-10 overflow-hidden", className)}>
      <div className="nature-orb nature-orb-one" />
      <div className="nature-orb nature-orb-two" />
      <div className="nature-orb nature-orb-three" />
      <img src={fern} alt="" className="nature-fern nature-fern-left" />
      <img src={fern} alt="" className="nature-fern nature-fern-right" />
      {items.map((leaf, i) => (
        <img key={i} src={fern} alt="" className="nature-falling-leaf absolute top-0" style={{ left: `${leaf.left}%`, width: leaf.size, animation: `leaf-fall ${leaf.dur}s linear ${leaf.delay}s infinite`, ["--drift" as string]: leaf.drift }} />
      ))}
    </div>
  );
}
