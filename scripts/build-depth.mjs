/**
 * Generates monocular depth maps for the architectural stills used by the
 * WebGL depth scenes.
 *
 * This is a one-off authoring tool, not part of the app build. The generated
 * maps are written to assets-source/depth; scripts/build-media.mjs then crops and compresses them into public/media/depth, so the site never needs the
 * model at runtime or at deploy time.
 *
 * The model runtime is intentionally NOT a project dependency. To re-run:
 *
 *   mkdir %TEMP%\medicart-depth-tool && cd %TEMP%\medicart-depth-tool
 *   npm init -y && npm install @huggingface/transformers@3 sharp
 *   set DEPTH_TOOL_DIR=%TEMP%\medicart-depth-tool
 *   node scripts/build-depth.mjs
 *
 * Model: onnx-community/depth-anything-v2-small (downloaded on first run).
 * Output: 8-bit greyscale, white = near, black = far, lightly blurred so the
 * displaced mesh does not tear along object silhouettes.
 */
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const toolDir = process.env.DEPTH_TOOL_DIR;
if (!toolDir) {
  console.error("Set DEPTH_TOOL_DIR to a folder with @huggingface/transformers and sharp installed.");
  process.exit(1);
}

const require = createRequire(path.join(toolDir, "package.json"));
const { pipeline, RawImage } = require("@huggingface/transformers");
// Use the copy of sharp that transformers.js itself loads. Two different
// libvips builds in one process conflict on Windows.
const sharp = createRequire(require.resolve("@huggingface/transformers"))("sharp");

/** 16:9 sources that need a depth map, relative to assets-source. Pass names as arguments to limit the run. */
const FRAMES = [
  "frame_010",
  "frame_016",
  "frame_023",
  "frame_030",
  "generated/shelving-wall",
  "generated/evening-entrance",
];
const OUT_WIDTH = 768;

const outDir = path.join(root, "assets-source", "depth");
await mkdir(outDir, { recursive: true });

const estimator = await pipeline(
  "depth-estimation",
  "onnx-community/depth-anything-v2-small",
  { dtype: "fp32" },
);

const only = process.argv.slice(2);
for (const name of FRAMES.filter((frame) => !only.length || only.includes(frame))) {
  const src = path.join(root, "assets-source", `${name}.jpg`);
  const decoded = await sharp(src)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const image = new RawImage(
    new Uint8ClampedArray(decoded.data),
    decoded.info.width,
    decoded.info.height,
    3,
  );
  const { depth } = await estimator(image);
  const raw = Buffer.from(depth.data);
  const file = path.join(outDir, `${path.basename(name)}.png`);
  await sharp(raw, {
    raw: { width: depth.width, height: depth.height, channels: 1 },
  })
    .resize({ width: OUT_WIDTH, kernel: "cubic" })
    .normalise()
    .blur(3.2)
    .png({ compressionLevel: 9 })
    .toFile(file);
  console.log(`depth  ${path.relative(root, file)}  (${depth.width}x${depth.height} -> ${OUT_WIDTH}w)`);
}
