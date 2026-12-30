import { cn } from "@/lib/utils";

/**
 * Drawn at its large size and scaled down into the corner, so the letters stay
 * crisp while the opening is on screen.
 */
export function Wordmark({ settled }: { settled: boolean }) {
  return (
    <h1
      className={cn(
        "pointer-events-none absolute left-0 top-0 z-20 origin-top-left whitespace-nowrap font-display leading-none tracking-[-0.05em]",
        "text-[60px] md:text-[160px]",
        "transition-transform duration-[1400ms] ease-out",
        settled
          ? "translate-x-5 translate-y-[22px] scale-[0.34] md:translate-x-8 md:translate-y-[21px] md:scale-[0.1375]"
          : "translate-x-[calc(50vw-50%)] translate-y-[24vh] scale-100 md:translate-y-[20vh]"
      )}
    >
      AstrON
    </h1>
  );
}
