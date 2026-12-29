/**
 * Central asset manifest for the MEDICART film, stills and depth maps.
 *
 * Every video and image used by the cinematic experience is referenced from
 * here. Files are produced by `npm run media:build` from /assets-source, so
 * swapping the film or re-cutting a still means editing one script and this
 * file, not hunting through components.
 */

const MEDIA = "/media";

export type Still = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Greyscale depth map (white = near). Present only for WebGL scenes. */
  depth?: string;
};

/** Timing facts about the source film, measured from the footage. */
export const FILM = {
  fps: 24,
  frames: 193,
  duration: 193 / 24,
  width: 1920,
  height: 1080,
  /**
   * The source has a title card burnt into the picture: logo, the headline
   * "Your Health Deserves a Better Experience.", a tagline and a button shape.
   * It is fully visible until `titleHold`, dissolves, and is gone by
   * `cleanStart`. Live HTML never repeats this wording.
   */
  titleHold: 45 / 24,
  cleanStart: 60 / 24,
  /** Where the burnt-in button sits, as fractions of the 16:9 frame. */
  titleButton: { left: 0.119, top: 0.667, width: 0.192, height: 0.069 },
  /** Accessible description of what the burnt-in title card says. */
  titleText:
    "Medicart. Your health deserves a better experience. Everyday healthcare, thoughtfully delivered.",
  /** Scroll-scrub ranges, in seconds of source footage. */
  segments: {
    /** Hero: the counter, then the walk across the pharmacy floor. */
    enter: { from: 60 / 24, to: 130 / 24 },
    /** People: the handover at the second counter. */
    people: { from: 130 / 24, to: 192 / 24 },
  },
  /**
   * Horizontal focus of the subject over time (0 = left edge, 1 = right edge).
   * Used to steer `object-position` when the viewport is narrower than 16:9,
   * so the crop follows the action instead of sitting dead centre.
   */
  focus: [
    [2.5, 0.74],
    [3.33, 0.6],
    [4.16, 0.42],
    [4.9, 0.5],
    [5.42, 0.62],
    [6.1, 0.66],
    [6.93, 0.58],
    [8.04, 0.52],
  ] as ReadonlyArray<readonly [number, number]>,
  sources: {
    /** 1920x1080, keyframe every 8 frames, no audio. For scroll scrubbing. */
    wide1080: `${MEDIA}/film/medicart-film-1080.mp4`,
    /** 1280x720 variant for smaller or data-constrained screens. */
    wide720: `${MEDIA}/film/medicart-film-720.mp4`,
    /** 864x1080 subject-tracked crop that starts at `cleanStart`. */
    portrait: `${MEDIA}/film/medicart-film-portrait.mp4`,
  },
  /** Seconds of the source missing from the front of the portrait file. */
  portraitOffset: 60 / 24,
} as const;

export const STILLS = {
  /** First clean frame of the film. Hero poster, pixel-matched to the video. */
  counterWide: {
    src: `${MEDIA}/stills/counter-wide.webp`,
    width: 1920,
    height: 1080,
    alt: "A pharmacist in an emerald uniform prepares a paper bag at a dark marble counter, in front of arched, softly lit shelving.",
  },
  counterPortrait: {
    src: `${MEDIA}/stills/counter-portrait.webp`,
    width: 864,
    height: 1080,
    alt: "A pharmacist in an emerald uniform prepares a paper bag at the dispensary counter.",
  },
  archPortrait: {
    src: `${MEDIA}/stills/arch-portrait.webp`,
    width: 756,
    height: 1080,
    alt: "An arched shelving niche with brass pendant lights, white flowers and glass jars on a marble counter.",
    depth: `${MEDIA}/depth/arch-portrait.webp`,
  },
  shelvesWide: {
    src: `${MEDIA}/stills/shelves-wide.webp`,
    width: 1920,
    height: 1080,
    alt: "A pharmacist in an emerald uniform at a marble counter, in front of softly lit shelving and a brass lamp.",
  },
  /** The shelving wall with nobody in it: a calm surface to set type over. */
  shelvingWall: {
    src: `${MEDIA}/stills/shelving-wall.webp`,
    width: 1920,
    height: 1080,
    alt: "A long wall of emerald shelving, lit from beneath each shelf, behind a dark marble counter.",
    depth: `${MEDIA}/depth/shelving-wall.webp`,
  },
  eveningEntrance: {
    src: `${MEDIA}/stills/evening-entrance.webp`,
    width: 1920,
    height: 1080,
    alt: "A quiet pharmacy counter in the evening, with white flowers, brass pendant lights and an arched wall of shelving.",
    depth: `${MEDIA}/depth/evening-entrance.webp`,
  },
  pathwayDiscover: {
    src: `${MEDIA}/stills/pathway-discover.webp`,
    width: 1152,
    height: 864,
    alt: "A hand takes a plain cream carton from a warmly lit emerald shelf.",
  },
  pathwayAsk: {
    src: `${MEDIA}/stills/pathway-ask.webp`,
    width: 1152,
    height: 864,
    alt: "A pharmacist listens to a customer in a cream sari across a marble counter.",
  },
  pathwayPrescription: {
    src: `${MEDIA}/stills/pathway-prescription.webp`,
    width: 1152,
    height: 864,
    alt: "A pharmacist reads a paper prescription under a brass lamp, pen in hand.",
  },
  serviceDelivery: {
    src: `${MEDIA}/stills/service-delivery.webp`,
    width: 1280,
    height: 720,
    alt: "A member of staff in an emerald jacket hands a sealed green bag to a man at his front door.",
  },
  /** The dispensary with a dark marble wall on the left: room for type. */
  dispensaryWide: {
    src: `${MEDIA}/stills/counter-depth.webp`,
    width: 1920,
    height: 1080,
    alt: "A pharmacist packs a paper bag at the dispensary counter, beside a dark marble wall and brass pendant lights.",
    depth: `${MEDIA}/depth/counter-depth.webp`,
  },
  exchangeWide: {
    src: `${MEDIA}/stills/exchange-wide.webp`,
    width: 1920,
    height: 1080,
    alt: "A pharmacist offers a green paper bag across a marble counter to a waiting customer.",
  },
  handoverStartWide: {
    src: `${MEDIA}/stills/handover-start-wide.webp`,
    width: 1920,
    height: 1080,
    alt: "A pharmacist lifts a green paper bag at the marble service counter as a customer approaches.",
  },
  handoverStartPortrait: {
    src: `${MEDIA}/stills/handover-start-portrait.webp`,
    width: 864,
    height: 1080,
    alt: "A pharmacist lifts a green paper bag at the marble service counter.",
  },
  handoverPortrait: {
    src: `${MEDIA}/stills/handover-portrait.webp`,
    width: 864,
    height: 1080,
    alt: "A pharmacist hands a green paper bag to a customer across a marble counter.",
  },
} as const satisfies Record<string, Still>;

/** Linear interpolation of the focus track at a given film time. */
export function focusAt(time: number): number {
  const track = FILM.focus;
  if (time <= track[0][0]) return track[0][1];
  for (let i = 1; i < track.length; i += 1) {
    const [t1, v1] = track[i];
    if (time <= t1) {
      const [t0, v0] = track[i - 1];
      return v0 + ((time - t0) / (t1 - t0)) * (v1 - v0);
    }
  }
  return track[track.length - 1][1];
}
