"use client";

import { useEffect, useState } from "react";

export const CHAPTERS = [
  { id: "enter", label: "Enter" },
  { id: "philosophy", label: "Philosophy" },
  { id: "collection", label: "Collection" },
  { id: "people", label: "People" },
  { id: "experience", label: "Experience" },
  { id: "visit", label: "Visit" },
] as const;

/**
 * A quiet index of the journey, pinned to the right edge on wide screens.
 * It uses `mix-blend-mode: difference`, so it stays legible over both the
 * dark film and the ivory editorial sections without knowing which is below.
 */
export function ChapterRail() {
  const [active, setActive] = useState<string>("enter");

  useEffect(() => {
    const sections = CHAPTERS.map((chapter) => document.getElementById(chapter.id)).filter(
      (node): node is HTMLElement => Boolean(node),
    );
    // A one-pixel band across the middle of the viewport: whichever chapter
    // crosses it is the current one.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((section) => io.observe(section));
    return () => io.disconnect();
  }, []);

  return (
    <nav className="chapter-rail" aria-label="Sections of this page">
      {CHAPTERS.map((chapter, index) => (
        <a
          key={chapter.id}
          href={`#${chapter.id}`}
          aria-current={active === chapter.id ? "true" : undefined}
        >
          <span>
            {String(index + 1).padStart(2, "0")} {chapter.label}
          </span>
          <i />
        </a>
      ))}
    </nav>
  );
}
