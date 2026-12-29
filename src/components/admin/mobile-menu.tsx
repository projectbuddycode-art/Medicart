"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";

/**
 * Administration menu for phones and small tablets, where the sidebar is
 * hidden. A native disclosure, closed again once a destination is chosen
 * because the admin layout stays mounted between pages.
 */
export function AdminMobileMenu({
  links,
  children,
}: {
  links: { href: string; label: string }[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => {
    if (ref.current) ref.current.open = false;
  };

  return (
    <details ref={ref} className="group bg-forest text-ivory md:hidden">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 [&::-webkit-details-marker]:hidden">
        <span className="text-[0.75rem] font-semibold uppercase tracking-[0.18em]">Administration</span>
        <span className="text-sm text-brass">
          <span className="group-open:hidden">Menu</span>
          <span className="hidden group-open:inline">Close</span>
        </span>
      </summary>
      <nav aria-label="Administration" className="grid grid-cols-2 border-t border-ivory/14 px-2 py-2">
        {links.map((link) => (
          <Link key={link.href} href={link.href} onClick={close} className="px-2 py-3 text-sm text-ivory/85">
            {link.label}
          </Link>
        ))}
      </nav>
      {children}
    </details>
  );
}
