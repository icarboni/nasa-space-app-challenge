import { cn } from "@/lib/utils";

interface PlanetDiscProps {
  texture: string;
  className?: string;
}

/** A flat, shaded planet made from its texture, for use outside the 3D scene. */
export function PlanetDisc({ texture, className }: PlanetDiscProps) {
  return (
    <span
      aria-hidden
      className={cn("relative block overflow-hidden rounded-full bg-muted", className)}
    >
      <span
        className="absolute inset-0 bg-[length:auto_100%] bg-center"
        style={{ backgroundImage: `url(${texture})` }}
      />
      <span className="absolute -inset-px rounded-full bg-[radial-gradient(circle_at_30%_30%,transparent_30%,hsl(var(--background)/0.55)_68%,hsl(var(--background)/0.94)_100%)]" />
    </span>
  );
}
