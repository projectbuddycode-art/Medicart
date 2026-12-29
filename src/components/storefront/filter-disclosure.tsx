"use client";

import type { ReactNode } from "react";
import { useMediaQuery } from "@/lib/motion";

/**
 * Phone and tablet keep brand, type and sort behind one control so the
 * catalogue photography is on the first screen. Wide screens keep the
 * filters open in the same row as search.
 *
 * `display: contents` is applied to a plain wrapper, not to `<details>`:
 * several browsers will not flatten a details element into the parent grid.
 */
export function FilterDisclosure({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  const wide = useMediaQuery("(min-width: 1024px)");
  if (wide === false) {
    return (
      <details className="catalogue-filters col-span-2" open={active}>
        <summary className="cursor-pointer list-none text-[0.8125rem] font-semibold tracking-wide text-emerald">
          Refine by brand, type or sort
        </summary>
        {children}
      </details>
    );
  }
  return <div className="contents">{children}</div>;
}
