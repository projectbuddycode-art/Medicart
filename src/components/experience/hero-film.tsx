"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { IconArrow } from "@/components/icons";
import { Mark } from "@/components/logo";
import { FILM, STILLS, focusAt } from "@/lib/media";
import { MQ, getGsap, prefersLightMedia, useMediaQuery } from "@/lib/motion";
import { createScrubber, pickWideSource, primeVideo, releaseVideo, type Scrubber } from "./film-scrubber";

const INTRO_SEEN = "medicart:intro-seen";

/** The title card is only legible when the 16:9 frame is barely cropped. */
const TITLE_MIN_ASPECT = 1.6;

const MATERIALS = ["Marble counters", "Emerald shelving", "Brass details", "Pendant light"];

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function once(target: EventTarget, event: string, timeout: number) {
  return new Promise<boolean>((resolve) => {
    const done = (ok: boolean) => {
      window.clearTimeout(timer);
      target.removeEventListener(event, onEvent);
      resolve(ok);
    };
    const onEvent = () => done(true);
    const timer = window.setTimeout(() => done(false), timeout);
    target.addEventListener(event, onEvent, { once: true });
  });
}

/**
 * Scenes 01 and 02: the doorway, and the walk inside.
 *
 * Wide screens: the film fills the viewport and scroll position drives
 * playback. On a first, direct visit the film's own burnt-in title card plays
 * once as an opening title; live HTML copy only appears as that card
 * dissolves, and it never repeats the card's wording.
 *
 * Phones and portrait tablets: the same journey through a subject-tracked 4:5
 * cut. The film rests inside an arched window; scrolling opens the window to
 * the full screen and walks the visitor inside, frame for frame.
 *
 * Reduced motion or Save-Data: a still photograph, fully laid out.
 */
export function HeroFilm() {
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const portrait = useMediaQuery(MQ.portrait);
  const reduced = useMediaQuery(MQ.reducedMotion);

  useEffect(() => {
    const el = rootRef.current;
    const video = videoRef.current;
    if (!el || !video || portrait === null || reduced === null) return;

    const html = document.documentElement;
    const { gsap, ScrollTrigger } = getGsap();
    const q = <T extends HTMLElement>(selector: string) => el.querySelector<T>(selector)!;
    const door = q(".hero-door");
    const media = q(".hero-media");
    const grade = q(".hero-grade");
    const dim = q(".hero-dim");
    const intro = q(".hero-intro");
    const copy = q(".hero-copy-inner");
    const cue = q(".hero-cue");
    const scene = q(".hero-scene");
    const sceneItems = el.querySelectorAll<HTMLElement>(".hero-scene [data-item]");

    const filmOff = reduced || prefersLightMedia();
    el.dataset.static = String(filmOff);
    el.dataset.phase = "loading";

    let disposed = false;
    let live = false;
    let scrubber: Scrubber | null = null;
    let watch = 0;
    const ctx = gsap.context(() => {}, el);
    const undo: Array<() => void> = [];
    const listen = (
      target: EventTarget,
      event: string,
      handler: EventListener,
      options?: AddEventListenerOptions,
    ) => {
      target.addEventListener(event, handler, options);
      undo.push(() => target.removeEventListener(event, handler, options));
    };

    const introPending = () =>
      html.hasAttribute("data-intro") && html.getAttribute("data-intro") !== "done";

    const finishIntro = () => {
      if (html.hasAttribute("data-intro")) html.setAttribute("data-intro", "done");
      el.dataset.phase = "live";
      try {
        sessionStorage.setItem(INTRO_SEEN, "1");
      } catch {
        // Private browsing: the title simply plays again next time.
      }
    };

    /** Distance over which the film is pinned and uncovered. */
    const scrubDistance = () => Math.max(0, el.offsetHeight - 2 * window.innerHeight);

    /* ---------------------------------------------------------------- */
    /* Film source                                                       */
    /* ---------------------------------------------------------------- */

    video.muted = true;
    video.playsInline = true;
    video.dataset.ready = "false";
    const attachFilm = () => {
      if (filmOff || video.getAttribute("src")) return;
      video.preload = "auto";
      video.src = portrait ? FILM.sources.portrait : pickWideSource();
      video.load();
    };
    if (!filmOff && portrait) {
      // Phones: keep the poster as LCP. The film is only needed once the
      // visitor starts to walk inside.
      listen(window, "scroll", attachFilm, { once: true, passive: true });
      const idle = window.setTimeout(attachFilm, 2200);
      undo.push(() => window.clearTimeout(idle));
    } else {
      attachFilm();
    }

    /* ---------------------------------------------------------------- */
    /* Resting, scroll-driven behaviour                                  */
    /* ---------------------------------------------------------------- */

    const goLive = () => {
      if (live || disposed) return;
      live = true;
      finishIntro();
      if (reduced) return;

      ctx.add(() => {
        // The next section slides over the pinned film; ease the picture back
        // a little while that happens so the hand-off has depth.
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el,
              start: () => `top+=${scrubDistance()} top`,
              end: () => `+=${window.innerHeight}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .to(media, { yPercent: -7, scale: 1.05 }, 0)
          .to(dim, { opacity: 0.6 }, 0);
      });

      if (filmOff) return;
      if (!portrait) attachFilm();

      // Scroll position is the playhead, on every screen size. The portrait
      // file starts later than the source, hence the offset.
      const offset = portrait ? FILM.portraitOffset : 0;
      const from = FILM.segments.enter.from - offset;
      const to = FILM.segments.enter.to - offset;
      scrubber = createScrubber(video, (time) => {
        if (!portrait) media.style.setProperty("--focus", `${(focusAt(time) * 100).toFixed(2)}%`);
      });
      const park = () => {
        scrubber?.snap(from + (to - from) * (trigger?.progress ?? 0));
      };
      listen(video, "seeked", () => {
        video.dataset.ready = "true";
      });

      let trigger: ReturnType<typeof ScrollTrigger.create> | null = null;
      ctx.add(() => {
        trigger = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: () => `+=${scrubDistance()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => scrubber?.setTarget(from + (to - from) * self.progress),
        });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${scrubDistance()}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        if (portrait) {
          tl.to(copy, { autoAlpha: 0, y: -28, duration: 0.16 }, 0)
            .to(door, { "--open": 1, duration: 0.42, ease: "power2.inOut" }, 0)
            .to(grade, { "--grade": 1, duration: 0.22 }, 0.36)
            .fromTo(scene, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" }, 0.5)
            .to(scene, { autoAlpha: 0, y: -18, duration: 0.08, ease: "power1.in" }, 0.92)
            .set({}, {}, 1);
          return;
        }
        tl.to(cue, { autoAlpha: 0, duration: 0.05 }, 0)
          .to(copy, { autoAlpha: 0, yPercent: -14, duration: 0.17, ease: "power1.in" }, 0.04)
          .fromTo(
            scene,
            { autoAlpha: 0, y: 36 },
            { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" },
            0.46,
          )
          .fromTo(
            sceneItems,
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.1, stagger: 0.03, ease: "power2.out" },
            0.52,
          )
          .to(scene, { autoAlpha: 0, y: -18, duration: 0.08, ease: "power1.in" }, 0.9)
          .set({}, {}, 1);
      });

      const arm = () => {
        park();
        if (portrait) primeVideo(video, park);
      };
      if (video.readyState >= 1) arm();
      else listen(video, "loadedmetadata", arm, { once: true });
    };

    /* ---------------------------------------------------------------- */
    /* Entrance                                                          */
    /* ---------------------------------------------------------------- */

    const enter = async () => {
      const poster = el.querySelector<HTMLImageElement>(".hero-poster");
      const posterReady =
        !poster || poster.complete ? Promise.resolve(true) : once(poster, "load", 2500);
      const fontsReady = Promise.race([document.fonts.ready.then(() => undefined), wait(2500)]);

      if (!introPending()) {
        goLive();
        return;
      }

      await Promise.all([posterReady, fontsReady, wait(650)]);
      if (disposed) return;
      if (window.scrollY > 8) {
        // The browser restored a scroll position: no ceremony, just the page.
        goLive();
        return;
      }

      html.setAttribute("data-intro", "playing");

      let seen = false;
      try {
        seen = sessionStorage.getItem(INTRO_SEEN) === "1";
      } catch {
        seen = false;
      }

      // The burnt-in title only plays when it can be seen whole, the film is
      // actually ready, and this is the first arrival of the session.
      let title = false;
      if (
        !portrait &&
        !filmOff &&
        !seen &&
        window.innerWidth / window.innerHeight >= TITLE_MIN_ASPECT
      ) {
        title = video.readyState >= 3 || (await once(video, "canplay", 1400));
        if (title) {
          video.currentTime = 0;
          title = video.seeking ? await once(video, "seeked", 900) : true;
        }
      }
      if (disposed || live) return;

      let skipped = false;
      let opening!: gsap.core.Timeline;
      ctx.add(() => {
        opening = gsap.timeline({ defaults: { ease: "expo.inOut" } });
      });
      // Any attempt to move on ends the ceremony at once.
      const skip = () => {
        if (skipped || live) return;
        skipped = true;
        window.cancelAnimationFrame(watch);
        video.pause();
        opening.progress(1);
        // Hide the film until it has been parked on a clean frame.
        video.dataset.ready = "false";
        goLive();
      };
      const skipKeys = new Set([" ", "ArrowDown", "PageDown", "End", "Escape", "Enter"]);
      listen(window, "wheel", skip, { passive: true });
      listen(window, "touchmove", skip, { passive: true });
      listen(window, "keydown", ((event: KeyboardEvent) => {
        if (skipKeys.has(event.key)) skip();
      }) as EventListener);

      opening
        .to(door, portrait ? { "--shut": 0, duration: 1.5 } : { "--open": 1, duration: 1.7 }, 0)
        .to(intro, { opacity: 0, duration: 0.5, ease: "none" }, 0);

      if (!title) {
        // No title card: the copy starts to rise while the doors finish.
        opening.call(() => !skipped && finishIntro(), [], 1.05).call(() => !skipped && goLive());
        return;
      }

      opening
        // Dissolve from the clean poster to the film's first frame as the
        // doorway reaches full width, so the title is never seen half-cropped.
        .call(() => {
          video.dataset.ready = "true";
        }, [], 0.95)
        .call(() => {
          if (skipped) return;
          el.dataset.phase = "title";
          video.play().catch(skip);
          const follow = () => {
            if (skipped || disposed) return;
            if (video.currentTime >= FILM.cleanStart) {
              video.pause();
              goLive();
              return;
            }
            // Live copy begins as the burnt-in title finishes dissolving.
            if (video.currentTime >= FILM.cleanStart - 0.3 && introPending()) finishIntro();
            watch = window.requestAnimationFrame(follow);
          };
          watch = window.requestAnimationFrame(follow);
        });
    };

    void enter();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(watch);
      undo.forEach((fn) => fn());
      scrubber?.destroy();
      ctx.revert();
      releaseVideo(video);
      video.dataset.ready = "false";
      for (const prop of ["--open", "--shut"]) door.style.removeProperty(prop);
      media.style.removeProperty("--focus");
      grade.style.removeProperty("--grade");
      if (html.hasAttribute("data-intro")) html.setAttribute("data-intro", "done");
    };
  }, [portrait, reduced]);

  const button = FILM.titleButton;
  const { props: wide } = getImageProps({
    src: STILLS.counterWide.src,
    width: STILLS.counterWide.width,
    height: STILLS.counterWide.height,
    alt: STILLS.counterWide.alt,
    sizes: "100vw",
    quality: 75,
  });
  const { props: tall } = getImageProps({
    src: STILLS.counterPortrait.src,
    width: STILLS.counterPortrait.width,
    height: STILLS.counterPortrait.height,
    alt: STILLS.counterPortrait.alt,
    sizes: "175vw",
    quality: 75,
  });

  return (
    <section ref={rootRef} className="hero" data-chapter="enter" id="enter" aria-label="Welcome to Medicart">
      <div className="hero-sticky">
        <div className="hero-door">
          <div className="hero-media">
            {/* One art-directed <picture>: phones never download the wide still. */}
            <picture>
              <source media={MQ.portrait} srcSet={tall.srcSet} sizes="175vw" />
              <img
                {...wide}
                alt={STILLS.counterWide.alt}
                className="hero-poster"
                fetchPriority="high"
                loading="eager"
                decoding="async"
              />
            </picture>
            {/* The film is silent and decorative; the poster above carries the description. */}
            <video ref={videoRef} muted playsInline disablePictureInPicture aria-hidden="true" tabIndex={-1} />
          </div>
          <div className="hero-grade" />
          <div className="hero-dim" />
        </div>

        <div className="hero-intro" aria-hidden="true">
          <span className="flex items-center gap-3">
            <Mark size={20} />
            <span className="text-[0.75rem] font-medium uppercase tracking-[0.34em] text-ivory">
              Medicart
            </span>
          </span>
          <span className="flex flex-col items-center gap-4">
            <span className="intro-line" />
            <span className="eyebrow text-ivory/60">Opening the doors</span>
          </span>
        </div>

        {/* A real link laid exactly over the button shape in the title card. */}
        <div className="hero-title-stage">
          <Link
            href="/products"
            aria-label="Explore our pharmacy"
            style={{
              left: `${button.left * 100}%`,
              top: `${button.top * 100}%`,
              width: `${button.width * 100}%`,
              height: `${button.height * 100}%`,
            }}
          />
        </div>

        <div className="hero-copy">
          <div className="hero-copy-inner">
            <p className="eyebrow hero-fade text-brass">A pharmacy, considered</p>
            <h1 className="display-xl mt-5 text-ivory sm:mt-7">
              <span className="line" style={{ "--i": 0 } as React.CSSProperties}>
                <span>The art of</span>
              </span>
              <span className="line" style={{ "--i": 1 } as React.CSSProperties}>
                <span className="italic text-brass">better care.</span>
              </span>
            </h1>
            <p
              className="hero-lede hero-fade lead mt-5 max-w-[30rem] text-ivory/78 sm:mt-7"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              Everyday wellbeing, prescriptions reviewed by a pharmacist, and a
              counter that still takes its time.
            </p>
            <div
              className="hero-fade mt-6 flex flex-wrap items-center gap-x-7 gap-y-4 sm:mt-9"
              style={{ "--i": 3 } as React.CSSProperties}
            >
              <Link href="/products" className="btn btn-brass">
                Enter the collection
                <IconArrow size={16} className="btn-arrow" />
              </Link>
              <Link href="/prescription" className="link-line text-[0.8125rem] font-medium tracking-wide text-ivory">
                Submit a prescription
              </Link>
            </div>
          </div>
        </div>

        <div className="hero-scene" data-chapter-note="inside">
          <div>
            <p className="eyebrow text-brass">02 — Inside</p>
            <p className="display-lg mt-4 font-serif text-ivory">Step inside.</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 pb-2 text-ivory/80 md:grid-cols-4 md:gap-x-9">
            {MATERIALS.map((item) => (
              <li key={item} data-item className="eyebrow border-t border-brass/50 pt-3">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-cue" aria-hidden="true">
          <span className="eyebrow">Scroll</span>
          <i />
        </div>
      </div>
    </section>
  );
}
