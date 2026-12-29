"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { IconArrow } from "@/components/icons";
import { STILLS } from "@/lib/media";
import { MQ, getGsap, useMediaQuery } from "@/lib/motion";
import { DEPTH_PROGRESS_EVENT, DepthPhoto } from "./depth-photo";

export type CollectionItem = {
  href: string;
  name: string;
  description: string;
  image: string;
};

/**
 * Scene 03: a walk along the shelving wall.
 *
 * Whenever motion is welcome, the section pins and vertical scroll becomes
 * sideways travel past a row of lit, arched niches. The shelving wall behind
 * moves as a slower depth layer. The page still scrolls natively; nothing is
 * hijacked. Phones and tablets get the same walk, with a heading and niches
 * sized to the narrower frame.
 *
 * Reduced motion: the same row is an ordinary swipeable, snap-scrolling list.
 */
export function CollectionGallery({ items }: { items: CollectionItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const reduced = useMediaQuery(MQ.reducedMotion);
  const stackedQuery = useMediaQuery(MQ.collectionStack);
  const pinned = reduced === false;

  useEffect(() => {
    const section = sectionRef.current;
    const rail = railRef.current;
    const sticky = stickyRef.current;
    const bar = barRef.current;
    if (!pinned || stackedQuery === null || !section || !rail || !sticky || !bar) return;

    const { gsap, ScrollTrigger } = getGsap();
    const backdrop = section.querySelector<HTMLElement>(".depth-photo");
    const track = rail.querySelector<HTMLElement>(".collection-track")!;
    section.dataset.pinned = "true";
    // Portrait: the heading stays put and the niches walk beneath it.
    // Landscape: heading and niches travel together, as one wall.
    const stacked = stackedQuery === true;
    const mover = stacked ? track : rail;

    const distance = () =>
      stacked
        ? Math.max(0, track.scrollWidth - sticky.clientWidth)
        : Math.max(0, rail.scrollWidth - window.innerWidth);
    const fit = () => {
      // One pixel of vertical scroll is one pixel of sideways travel.
      section.style.height = `${window.innerHeight + distance()}px`;
    };
    fit();

    let trigger: ReturnType<typeof ScrollTrigger.create> | undefined;
    const ctx = gsap.context(() => {
      const tween = gsap.to(mover, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onRefreshInit: fit,
          onUpdate: (self) => {
            bar.style.transform = `scaleX(${self.progress})`;
            backdrop?.dispatchEvent(
              new CustomEvent<number>(DEPTH_PROGRESS_EVENT, { detail: self.progress }),
            );
          },
        },
      });
      trigger = tween.scrollTrigger;

      // Each photograph drifts slightly inside its niche as it passes: the
      // opening and what is behind it move at different speeds.
      gsap.fromTo(
        rail.querySelectorAll(".niche-frame img"),
        { xPercent: -5 },
        {
          xPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: () => `+=${distance() + 2 * window.innerHeight}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, section);

    // Keyboard users tab through the niches; bring the focused one on screen
    // by moving the page, which is what drives the rail.
    const onFocus = (event: FocusEvent) => {
      const niche = (event.target as HTMLElement).closest<HTMLElement>("[data-niche]");
      if (!niche || !trigger) return;
      sticky.scrollLeft = 0;
      const origin = stacked ? niche.offsetLeft : niche.offsetLeft + (niche.parentElement?.offsetLeft ?? 0);
      const wanted = Math.min(
        distance(),
        Math.max(0, origin - (window.innerWidth - niche.offsetWidth) / 2),
      );
      window.scrollTo({ top: trigger.start + wanted });
    };
    const keepStill = () => {
      if (sticky.scrollLeft !== 0) sticky.scrollLeft = 0;
    };
    rail.addEventListener("focusin", onFocus);
    sticky.addEventListener("scroll", keepStill);

    let alive = true;
    document.fonts.ready.then(() => alive && ScrollTrigger.refresh());

    return () => {
      alive = false;
      rail.removeEventListener("focusin", onFocus);
      sticky.removeEventListener("scroll", keepStill);
      ctx.revert();
      section.style.height = "";
      bar.style.transform = "";
      delete section.dataset.pinned;
      ScrollTrigger.refresh();
    };
  }, [pinned, stackedQuery]);

  // Swipe mode: the finger drives the depth camera, the drift and the bar.
  useEffect(() => {
    const section = sectionRef.current;
    const track = section?.querySelector<HTMLElement>(".collection-track");
    const bar = barRef.current;
    if (reduced !== true || !section || !track || !bar) return;

    const backdrop = section.querySelector<HTMLElement>(".depth-photo");
    const niches = [...track.querySelectorAll<HTMLElement>(".niche-frame")].map((frame) => ({
      frame,
      image: frame.querySelector<HTMLElement>("img"),
    }));
    let queued = 0;
    const update = () => {
      queued = 0;
      const travel = Math.max(1, track.scrollWidth - track.clientWidth);
      const progress = Math.min(1, Math.max(0, track.scrollLeft / travel));
      bar.style.transform = `scaleX(${Math.max(0.06, progress)})`;
      backdrop?.dispatchEvent(new CustomEvent<number>(DEPTH_PROGRESS_EVENT, { detail: progress }));
      for (const { frame, image } of niches) {
        if (!image) continue;
        const rect = frame.getBoundingClientRect();
        const offset = (rect.left + rect.width / 2) / window.innerWidth - 0.5;
        image.style.translate = `${(Math.max(-1, Math.min(1, offset)) * -5).toFixed(2)}% 0`;
      }
    };
    const onScroll = () => {
      if (!queued) queued = window.requestAnimationFrame(update);
    };
    update();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(queued);
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      bar.style.transform = "";
      for (const { image } of niches) image?.style.removeProperty("translate");
    };
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="collection"
      className="collection"
      aria-labelledby="collection-heading"
    >
      <div ref={stickyRef} className="collection-sticky">
        {/* The shelving wall: a depth layer behind the niches. */}
        <div className="absolute inset-0" aria-hidden="true">
          <DepthPhoto
            still={{ ...STILLS.shelvingWall, alt: "" }}
            sizes="100vw"
            className="h-full w-full"
            driver="external"
            strength={0.55}
            dolly={0.12}
            truck={0.34}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,47,41,0.9)_0%,rgba(3,47,41,0.66)_50%,rgba(3,47,41,0.78)_100%),linear-gradient(0deg,rgba(3,47,41,0.72)_0%,rgba(3,47,41,0)_50%)]" />
        </div>

        <div ref={railRef} className="collection-rail relative">
          <header className="collection-head">
            <p className="eyebrow text-brass" data-reveal="up">
              The collection
            </p>
            <h2 id="collection-heading" className="display-lg mt-6 text-ivory" data-reveal="lines">
              <span className="line" style={{ "--i": 0 } as React.CSSProperties}>
                <span>Everything for</span>
              </span>
              <span className="line" style={{ "--i": 1 } as React.CSSProperties}>
                <span>
                  everyday <span className="italic text-brass">wellbeing.</span>
                </span>
              </span>
            </h2>
            <p
              className="lead mt-7 max-w-[30rem] text-ivory/72"
              data-reveal="up"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              Eight ranges, kept deliberately clear. Walk the shelves, then
              open any one to see what is in it.
            </p>
            <Link
              href="/products"
              className="link-line mt-9 text-[0.8125rem] font-semibold tracking-wide text-ivory"
              data-reveal="up"
              style={{ "--i": 3 } as React.CSSProperties}
            >
              View the full catalogue
              <IconArrow size={16} />
            </Link>
          </header>

          <ul className="collection-track hide-scrollbar" aria-label="Product ranges">
            {items.map((item, index) => (
              <li key={item.href + item.name} className="flex">
                <Link href={item.href} className="niche group" data-niche>
                  <span className="eyebrow mb-4 text-brass/80" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="niche-frame">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 24vw, 72vw"
                      className="scale-[1.12] object-cover"
                      loading="eager"
                    />
                  </span>
                  <span className="mt-6 block font-serif text-[1.65rem] leading-tight text-ivory">
                    {item.name}
                  </span>
                  <span className="niche-copy mt-2 block text-[0.8125rem] leading-5 text-ivory/75">
                    {item.description}
                  </span>
                  <span className="niche-rule mt-5 block" />
                  <span className="eyebrow mt-4 flex items-center gap-2 text-brass">
                    Explore
                    <IconArrow
                      size={14}
                      className="transition-transform duration-700 ease-luxe group-hover:translate-x-1.5"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="collection-progress" aria-hidden="true">
          <span ref={barRef} />
        </div>
      </div>
    </section>
  );
}
