import Link from "next/link";
import { cn } from "@/lib/utils";

/** The pharmacy cross, drawn as a single brass outline like the film's mark. */
export function Mark({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M9.2 2.75h5.6a1 1 0 0 1 1 1V8.2h4.45a1 1 0 0 1 1 1v5.6a1 1 0 0 1-1 1H15.8v4.45a1 1 0 0 1-1 1H9.2a1 1 0 0 1-1-1V15.8H3.75a1 1 0 0 1-1-1V9.2a1 1 0 0 1 1-1H8.2V3.75a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M12 8.6v6.8M8.6 12h6.8"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({
  className,
  light = false,
  onClick,
}: {
  className?: string;
  /** Force ivory lettering (dark surfaces such as the admin sidebar). */
  light?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-3",
        light && "text-ivory",
        className,
      )}
      aria-label="Medicart home"
    >
      <Mark className="text-brass" />
      <span className="text-[0.8125rem] font-medium uppercase leading-none tracking-[0.34em]">
        Medicart
      </span>
    </Link>
  );
}
