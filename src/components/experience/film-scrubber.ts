import { FILM } from "@/lib/media";

const FRAME = 1 / FILM.fps;

export type Scrubber = {
  /** Ask the film to move towards this time. Cheap; call as often as needed. */
  setTarget(time: number): void;
  /** Jump without easing (initial position, or after a mode change). */
  snap(time: number): void;
  /** The eased time the scrubber is currently showing. */
  time(): number;
  destroy(): void;
};

/**
 * Scroll-driven playback for a <video>.
 *
 * Scroll handlers only record a target time. One requestAnimationFrame loop
 * eases towards it and issues a seek when, and only when:
 *   - the previous seek has finished (never queue seeks behind each other),
 *   - the eased time has moved to a different frame of the 24 fps source.
 * The loop stops itself as soon as the picture has caught up, so an idle page
 * costs nothing.
 */
export function createScrubber(
  video: HTMLVideoElement,
  onFrame?: (time: number) => void,
): Scrubber {
  let target = video.currentTime;
  let current = target;
  let shownFrame = -1;
  let raf = 0;
  let last = 0;
  let alive = true;

  const seekTo = (time: number) => {
    const frame = Math.round(time / FRAME);
    if (frame === shownFrame) return;
    shownFrame = frame;
    // Aim at the middle of the frame so rounding can never land on its
    // neighbour.
    const end = Number.isFinite(video.duration) ? video.duration - 0.001 : Infinity;
    video.currentTime = Math.max(0, Math.min(frame * FRAME + FRAME / 2, end));
  };

  const tick = (now: number) => {
    raf = 0;
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;

    const diff = target - current;
    // Frame-rate independent easing with a ~110 ms time constant: the camera
    // glides to a stop instead of stepping with the wheel.
    current = Math.abs(diff) < 0.003 ? target : current + diff * (1 - Math.exp(-dt / 0.11));

    if (!video.seeking && video.readyState >= 1) {
      seekTo(current);
    }
    onFrame?.(current);

    if (current !== target || video.seeking) {
      raf = requestAnimationFrame(tick);
    }
  };

  const wake = () => {
    if (!raf && alive) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  return {
    setTarget(time) {
      target = time;
      wake();
    },
    snap(time) {
      target = time;
      current = time;
      shownFrame = -1;
      if (video.readyState >= 1) seekTo(time);
      onFrame?.(time);
    },
    time: () => current,
    destroy() {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}

/** Choose the film file that suits this screen and connection. */
export function pickWideSource(): string {
  const pixels = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
  return pixels >= 1500 ? FILM.sources.wide1080 : FILM.sources.wide720;
}

/**
 * iOS Safari will not decode seeked frames until a video has played once. A
 * muted play and immediate pause unlocks it. If the phone refuses (low power
 * mode), nothing is shown and the poster photograph stays in place.
 */
export function primeVideo(video: HTMLVideoElement, then: () => void) {
  video
    .play()
    .then(() => {
      video.pause();
      then();
    })
    .catch(() => undefined);
}

/** Release the decoder and any buffered data held by a video element. */
export function releaseVideo(video: HTMLVideoElement) {
  try {
    video.pause();
    video.removeAttribute("src");
    video.load();
  } catch {
    // The element may already be detached; nothing to release.
  }
}
