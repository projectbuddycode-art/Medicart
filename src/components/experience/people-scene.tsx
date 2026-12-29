"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { IconArrow } from "@/components/icons";
import { FILM, STILLS } from "@/lib/media";
import { MQ, getGsap, prefersLightMedia, useMediaQuery } from "@/lib/motion";
import { createScrubber, pickWideSource, primeVideo, releaseVideo, type Scrubber } from "./film-scrubber";

type Detail = { label: string; value: string };

/**
 * Scene 04: the handover.
 *
 * Wide screens: the section pins and the last part of the film is scrubbed by
 * scroll, first as a framed picture beside the copy, then opening to fill the
 * screen for the moment the bag changes hands.
 *
 * Phones and upright tablets: the same shot, in the same order. The copy is
 * read first, then the film pins inside the store's arch and opens to the full
 * screen for the handover.
 *
 * Reduced motion and Save-Data: a photograph and the same copy, as an ordinary
 * section.
 */
export function PeopleScene({ details, verified }: { details: Detail[]; verified: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 600px) and (orientation: landscape)");
  const reduced = useMediaQuery(MQ.reducedMotion);
  const portrait = useMediaQuery(MQ.portrait);
  const shortLandscape = useMediaQuery("(orientation: landscape) and (max-height: 599px)");
  const layout =
    reduced !== false || wide === null || portrait === null || shortLandscape === null
      ? "still"
      : shortLandscape
        ? "still"
        : wide
          ? "wide"
          : "tall";

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (layout === "still" || !section || !video || prefersLightMedia()) return;

    const { gsap, ScrollTrigger } = getGsap();
    const frame = section.querySelector<HTMLElement>(".people-frame")!;
    const copy = section.querySelector<HTMLElement>(".people-copy")!;
    const close = section.querySelector<HTMLElement>(".people-close")!;
    const stage = section.querySelector<HTMLElement>(".people-stage")!;
    const offset = portrait ? FILM.portraitOffset : 0;
    const from = FILM.segments.people.from - offset;
    const to = FILM.segments.people.to - offset;
    /** What pins: the whole section on wide screens, only the film on phones. */
    const pin = layout === "wide" ? section : stage;

    section.dataset.pinned = layout;
    video.muted = true;
    video.playsInline = true;
    video.dataset.ready = "false";

    let scrubber: Scrubber | null = null;
    let progress = 0;
    const timeAt = (p: number) => from + (to - from) * p;

    // The file is already in the HTTP cache from the hero; attach it only
    // when this scene is close, so two decoders are not held for no reason.
    const onSeeked = () => {
      video.dataset.ready = "true";
    };
    const onMeta = () => scrubber?.snap(timeAt(progress));
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        approach.disconnect();
        video.preload = "auto";
        video.src = portrait ? FILM.sources.portrait : pickWideSource();
        video.addEventListener("seeked", onSeeked);
        video.addEventListener("loadedmetadata", onMeta, { once: true });
        scrubber = createScrubber(video);
        video.load();
        if (portrait) primeVideo(video, onMeta);
      },
      { rootMargin: "150% 0px" },
    );
    approach.observe(pin);

    const ctx = gsap.context(() => {
      const distance = () => Math.max(1, pin.offsetHeight - window.innerHeight);

      ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: () => `+=${distance()}`,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress = self.progress;
          scrubber?.setTarget(timeAt(progress));
        },
      });

      const timeline = gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      if (layout === "wide") {
        timeline.to(copy, { autoAlpha: 0, x: -40, duration: 0.14, ease: "power1.in" }, 0.24);
      }
      timeline
        .to(frame, { "--o": 1, duration: 0.34, ease: "power2.inOut" }, layout === "wide" ? 0.3 : 0.08)
        .fromTo(
          close,
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" },
          0.66,
        )
        .set({}, {}, 1);
    }, section);

    return () => {
      approach.disconnect();
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("loadedmetadata", onMeta);
      scrubber?.destroy();
      ctx.revert();
      releaseVideo(video);
      video.dataset.ready = "false";
      frame.style.removeProperty("--o");
      delete section.dataset.pinned;
      ScrollTrigger.refresh();
    };
  }, [layout, portrait]);

  return (
    <section ref={sectionRef} id="people" className="people on-light" aria-labelledby="people-heading">
      <div className="people-sticky">
        <div className="people-copy">
          <div className="flex items-baseline justify-between border-b border-ink/12 pb-5">
            <p className="eyebrow text-brass-ink" data-reveal="up">
              Our people
            </p>
            <p className="eyebrow text-mute" data-reveal="up" aria-hidden="true">
              04
            </p>
          </div>
          <h2 id="people-heading" className="display-md mt-9 text-forest" data-reveal="lines">
            <span className="line" style={{ "--i": 0 } as React.CSSProperties}>
              <span>A human touch</span>
            </span>
            <span className="line" style={{ "--i": 1 } as React.CSSProperties}>
              <span className="italic">to healthcare.</span>
            </span>
          </h2>
          <p
            className="lead mt-7 max-w-[32rem] text-mute"
            data-reveal="up"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Every prescription sent through this site goes to the pharmacy&rsquo;s
            registered pharmacist for review. Nothing is dispensed on an upload
            alone, and a question is always welcome.
          </p>

          <dl
            className="mt-9 grid gap-x-8 gap-y-4 border-t border-ink/12 pt-6 text-sm sm:grid-cols-2"
            data-reveal="up"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            {details
              .filter((detail) => verified || detail.label === "At the counter")
              .map((detail) => (
              <div key={detail.label}>
                <dt className="eyebrow text-mute">{detail.label}</dt>
                <dd className="mt-1.5 leading-6 text-ink">{detail.value}</dd>
              </div>
            ))}
          </dl>
          {!verified ? (
            <p className="mt-4 text-xs leading-5 text-mute" data-reveal="fade">
              Pharmacist name and registration appear here once the pharmacy has
              supplied and verified them.
            </p>
          ) : null}

          <div
            className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
            data-reveal="up"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            <Link href="/contact" className="btn btn-emerald">
              Speak to the pharmacy
              <IconArrow size={16} className="btn-arrow" />
            </Link>
            <Link
              href="/prescription"
              className="link-line text-[0.8125rem] font-semibold tracking-wide text-emerald"
            >
              Submit a prescription
            </Link>
          </div>
        </div>

        <div className="people-stage">
          <div className="people-frame">
            <div className="people-film">
              <Image
                src={STILLS.handoverPortrait.src}
                alt={STILLS.handoverPortrait.alt}
                width={STILLS.handoverPortrait.width}
                height={STILLS.handoverPortrait.height}
                sizes="(min-width: 768px) 42vw, 100vw"
                className="people-poster-tall"
              />
              <Image
                src={STILLS.handoverStartPortrait.src}
                alt={STILLS.handoverStartPortrait.alt}
                width={STILLS.handoverStartPortrait.width}
                height={STILLS.handoverStartPortrait.height}
                sizes="175vw"
                className="people-poster-start"
              />
              <Image
                src={STILLS.handoverStartWide.src}
                alt={STILLS.handoverStartWide.alt}
                width={STILLS.handoverStartWide.width}
                height={STILLS.handoverStartWide.height}
                sizes="100vw"
                className="people-poster-wide"
              />
              <video ref={videoRef} muted playsInline disablePictureInPicture aria-hidden="true" tabIndex={-1} />
            </div>

            <div className="people-close">
              <p className="display-lg font-serif">
                Handed over <span className="block italic text-brass">in person.</span>
              </p>
              <Link href="/contact" className="btn btn-outline-light mb-2 flex-none">
                Visit the counter
                <IconArrow size={16} className="btn-arrow" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
