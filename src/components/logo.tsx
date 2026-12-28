import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("flex shrink-0 items-center gap-2", className)}
      aria-label="Medicart home"
    >
      <span
        className={cn(
          "grid h-8 w-8 place-items-center rounded-full border",
          light
            ? "border-white/20 bg-white/10 text-gold"
            : "border-emerald/15 bg-emerald text-gold",
        )}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M12 5v14M7 10h10"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </span>
      <span className="leading-none">
        <span
          className={cn(
            "block font-serif text-[1.2rem] tracking-tight",
            light ? "text-white" : "text-emerald",
          )}
        >
          Medicart
        </span>
        <span
          className={cn(
            "mt-0.5 block text-[10px] uppercase tracking-[0.22em]",
            light ? "text-white/60" : "text-mute",
          )}
        >
          Healthcare
        </span>
      </span>
    </Link>
  );
}
