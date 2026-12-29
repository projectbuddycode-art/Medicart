/**
 * MEDICART media pipeline.
 *
 * Turns the raw film and extracted frames in /assets-source into the
 * web-ready files referenced by src/lib/media.ts. Requires ffmpeg on PATH.
 *
 *   npm run media:build
 *
 * What it produces (all under public/media):
 *
 *   film/medicart-film-1080.mp4   Scroll-scrub master. Same footage as the
 *   film/medicart-film-720.mp4    original, re-encoded with a keyframe every
 *                                 8 frames and no B-frames so seeking is
 *                                 cheap. Audio removed (the site is silent).
 *   film/medicart-film-portrait.mp4
 *                                 4:5 crop for phones and upright tablets. The
 *                                 crop window tracks the subject along a
 *                                 spline, and the clip starts after the
 *                                 burnt-in title has faded. Encoded for
 *                                 scrubbing, like the wide versions.
 *   stills/*.webp                 High-quality masters for next/image.
 *   images/niches, images/products (under public)
 *                                 Range and product photography.
 *   depth/*.webp                  Depth maps cropped to match the stills
 *                                 (sources come from scripts/build-depth.mjs).
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(root, "assets-source");
const OUT = path.join(root, "public", "media");
const FILM = path.join(SRC, "medicart-film-original.mp4");

const FPS = 24;
/** First frame on which the burnt-in title is completely gone. */
const CLEAN_START = 60 / FPS;

for (const dir of ["film", "stills", "depth"]) {
  mkdirSync(path.join(OUT, dir), { recursive: true });
}

function ffmpeg(args, label) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    stdio: ["ignore", "inherit", "inherit"],
  });
  if (result.status !== 0) {
    throw new Error(`ffmpeg failed: ${label}`);
  }
}

function report(file) {
  const kb = Math.round(statSync(file).size / 1024);
  console.log(`${String(kb).padStart(6)} KB  ${path.relative(root, file)}`);
}

/* ------------------------------------------------------------------ */
/* Film                                                                */
/* ------------------------------------------------------------------ */

const scrubArgs = (height, crf) => [
  "-i", FILM,
  "-an",
  "-vf", `scale=-2:${height}:flags=lanczos`,
  "-c:v", "libx264",
  "-profile:v", "high",
  "-pix_fmt", "yuv420p",
  "-preset", "slow",
  "-crf", String(crf),
  // Short closed GOPs and no B-frames: any frame is at most 7 decodes away
  // from a keyframe, which keeps scroll scrubbing responsive.
  "-g", "8", "-keyint_min", "8", "-sc_threshold", "0", "-bf", "0",
  "-movflags", "+faststart",
];

/** `npm run media:build -- --stills` skips the (slow) film encodes. */
const stillsOnly = process.argv.includes("--stills");

const film1080 = path.join(OUT, "film", "medicart-film-1080.mp4");
const film720 = path.join(OUT, "film", "medicart-film-720.mp4");
if (!stillsOnly) {
  ffmpeg([...scrubArgs(1080, 23), film1080], "film 1080");
  report(film1080);
  ffmpeg([...scrubArgs(720, 23), film720], "film 720");
  report(film720);
}

/**
 * Portrait camera. Keyframes are [source time in seconds, crop x in source
 * pixels] for an 864x1080 window, chosen by eye from the extracted frames so
 * the pharmacist, then the architecture, then the handover stay in frame.
 */
const PORTRAIT_W = 864;
const PORTRAIT_KEYS = [
  [2.5, 1050],
  [3.33, 700],
  [4.16, 240],
  [4.7, 330],
  [5.3, 860],
  [6.1, 950],
  [6.93, 800],
  [8.05, 700],
];

/** Catmull-Rom tangents, then one cubic Hermite segment per interval. */
function splineExpression(keys, offset) {
  const tangent = (i) => {
    const prev = keys[Math.max(0, i - 1)];
    const next = keys[Math.min(keys.length - 1, i + 1)];
    return (next[1] - prev[1]) / (next[0] - prev[0]);
  };
  let expr = String(keys[keys.length - 1][1]);
  for (let i = keys.length - 2; i >= 0; i -= 1) {
    const [t0, p0] = keys[i];
    const [t1, p1] = keys[i + 1];
    const dt = t1 - t0;
    const m0 = tangent(i) * dt;
    const m1 = tangent(i + 1) * dt;
    const s = `((t+${offset}-${t0})/${dt})`;
    const segment =
      `((2*${s}^3-3*${s}^2+1)*${p0}` +
      `+(${s}^3-2*${s}^2+${s})*${m0}` +
      `+(-2*${s}^3+3*${s}^2)*${p1}` +
      `+(${s}^3-${s}^2)*${m1})`;
    expr = `if(lt(t+${offset},${t1}),${segment},${expr})`;
  }
  return `clip(${expr},0,${1920 - PORTRAIT_W})`;
}

const portrait = path.join(OUT, "film", "medicart-film-portrait.mp4");
if (!stillsOnly) ffmpeg(
  [
    "-ss", String(CLEAN_START),
    "-i", FILM,
    "-an",
    "-vf",
    `crop=${PORTRAIT_W}:1080:x='${splineExpression(PORTRAIT_KEYS, CLEAN_START)}':y=0`,
    "-c:v", "libx264",
    "-profile:v", "high",
    "-pix_fmt", "yuv420p",
    "-preset", "slow",
    "-crf", "26",
    "-g", "8", "-keyint_min", "8", "-sc_threshold", "0", "-bf", "0",
    "-movflags", "+faststart",
    portrait,
  ],
  "film portrait",
);
if (!stillsOnly) report(portrait);

/* ------------------------------------------------------------------ */
/* Stills and matching depth maps                                      */
/* ------------------------------------------------------------------ */

/** Grab an exact frame from the film as a lossless PNG buffer source. */
function grabFrame(frameIndex, file) {
  ffmpeg(
    ["-i", FILM, "-vf", `select='eq(n,${frameIndex})'`, "-frames:v", "1", "-fps_mode", "passthrough", file],
    `frame ${frameIndex}`,
  );
}

const tmp = path.join(root, ".tmp-shots", "media-build");
mkdirSync(tmp, { recursive: true });

const framePng = (index) => {
  const file = path.join(tmp, `film-${index}.png`);
  if (!existsSync(file)) grabFrame(index, file);
  return file;
};

/**
 * name      output basename
 * from      extracted frame in assets-source, or { film: frameIndex }
 * crop      optional [left, top, width, height] in 1920x1080 source pixels
 * depth     name of the depth source (assets-source/depth/<depth>.png)
 * width     optional output width, for sources smaller than the space they fill
 */
const STILLS = [
  // Hero poster: the first clean frame, so it matches the film exactly.
  { name: "counter-wide", from: { film: 60 } },
  { name: "counter-portrait", from: { film: 60 }, crop: [1050, 0, 864, 1080] },
  // Philosophy: the arched dispensary niche, pendants and marble wall.
  { name: "arch-portrait", from: "frame_010", crop: [300, 0, 756, 1080], depth: "frame_010" },
  { name: "counter-depth", from: "frame_010", depth: "frame_010" },
  // Collection backdrop: the long shelving wall, with nobody in it, so no face
  // shows through behind the type.
  { name: "shelving-wall", from: "generated/shelving-wall", depth: "shelving-wall", width: 1920 },
  // Visit: the counter in the evening, with a marble wall to set type on.
  { name: "evening-entrance", from: "generated/evening-entrance", depth: "evening-entrance", width: 1920 },
  { name: "shelves-wide", from: "frame_016" },
  // The three ways in, and the delivery service.
  { name: "pathway-discover", from: "generated/pathway-discover" },
  { name: "pathway-ask", from: "generated/pathway-ask" },
  { name: "pathway-prescription", from: "generated/pathway-prescription" },
  { name: "service-delivery", from: "generated/service-delivery" },
  // People: first frame of the handover sequence, and a phone crop.
  { name: "handover-start-wide", from: { film: 130 } },
  { name: "handover-start-portrait", from: { film: 130 }, crop: [880, 0, 864, 1080] },
  { name: "handover-portrait", from: "frame_030", crop: [640, 0, 864, 1080] },
  // Detail for the philosophy spread.
  { name: "exchange-wide", from: "frame_023" },
];

for (const still of STILLS) {
  const input =
    typeof still.from === "string"
      ? path.join(SRC, `${still.from}.jpg`)
      : framePng(still.from.film);
  let image = sharp(input);
  if (still.crop) {
    const [left, top, width, height] = still.crop;
    image = image.extract({ left, top, width, height });
  }
  if (still.width) image = image.resize({ width: still.width, kernel: "lanczos3" });
  const file = path.join(OUT, "stills", `${still.name}.webp`);
  await image.webp({ quality: 90, effort: 6 }).toFile(file);
  report(file);

  if (still.depth) {
    const depthSrc = path.join(SRC, "depth", `${still.depth}.png`);
    if (!existsSync(depthSrc)) {
      console.warn(`  (no depth source for ${still.name}; run scripts/build-depth.mjs)`);
      continue;
    }
    let depth = sharp(depthSrc);
    if (still.crop) {
      const meta = await sharp(depthSrc).metadata();
      const k = meta.width / 1920;
      const [left, top, width, height] = still.crop.map((v) => Math.round(v * k));
      depth = depth.extract({
        left,
        top,
        width: Math.min(width, meta.width - left),
        height: Math.min(height, meta.height - top),
      });
    }
    const depthFile = path.join(OUT, "depth", `${still.name}.webp`);
    await depth.greyscale().webp({ quality: 82 }).toFile(depthFile);
    report(depthFile);
  }
}

/* ------------------------------------------------------------------ */
/* Range and product photography                                        */
/* ------------------------------------------------------------------ */

const IMAGES = path.join(root, "public", "images");
mkdirSync(path.join(IMAGES, "niches"), { recursive: true });
mkdirSync(path.join(IMAGES, "products"), { recursive: true });

for (const name of readdirSync(path.join(SRC, "generated")).sort()) {
  const match = /^(niche|product)-(.+)\.jpg$/.exec(name);
  if (!match) continue;
  const file = path.join(IMAGES, match[1] === "niche" ? "niches" : "products", `${match[2]}.webp`);
  await sharp(path.join(SRC, "generated", name)).webp({ quality: 88, effort: 6 }).toFile(file);
  report(file);
}

console.log("\nMedia build complete.");
