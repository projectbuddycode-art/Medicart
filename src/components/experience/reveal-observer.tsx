"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One IntersectionObserver for every `[data-reveal]` element on the page.
 *
 * Server components only need to add the attribute; this adds `.is-in` when
 * the element scrolls into view, and CSS does the rest. A MutationObserver
 * picks up content that streams in later through Suspense.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.01 },
    );

    const scan = () => {
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((node) => {
        if (seen.has(node)) return;
        seen.add(node);
        io.observe(node);
      });
    };

    let queued = 0;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = window.requestAnimationFrame(() => {
        queued = 0;
        scan();
      });
    });

    scan();
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.cancelAnimationFrame(queued);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
