"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Still } from "@/lib/media";
import { MQ, canRenderDepth, clamp01 } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { DepthStage } from "./depth-stage";

/** Event other components can dispatch to drive the camera themselves. */
export const DEPTH_PROGRESS_EVENT = "depth:progress";

type Props = {
  still: Still;
  sizes: string;
  className?: string;
  /** Stand-off of the nearest surface. Around 0.3 to 0.5 reads as a real room. */
  strength?: number;
  /** Forward camera travel while the picture crosses the viewport. */
  dolly?: number;
  /** Sideways camera travel while the picture crosses the viewport. */
  truck?: number;
  /**
   * "viewport": camera follows the picture's own position on screen.
   * "external": camera follows DEPTH_PROGRESS_EVENT (used inside pinned scenes).
   */
  driver?: "viewport" | "external";
  /** Horizontal crop focus when the box is narrower than the picture. */
  focus?: number;
  eager?: boolean;
};

/**
 * An architectural photograph with a moving perspective camera.
 *
 * What is always rendered is an ordinary, optimised, responsive image. A WebGL
 * canvas then fades in above it, showing the same picture as a depth-displaced
 * mesh. If WebGL is missing, fails, or loses its context, the canvas is simply
 * never shown and the image remains.
 *
 * Phones get the same effect with a coarser mesh and a lower pixel ratio.
 * Skipped with reduced motion, with Save-Data, and on low-memory devices.
 */
export function DepthPhoto({
  still,
  sizes,
  className,
  strength = 0.42,
  dolly = 0.3,
  truck = 0,
  driver = "viewport",
  focus = 0.5,
  eager = false,
}: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const depthSrc = still.depth;

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas || !depthSrc) return;
    if (!canRenderDepth()) return;

    let stage: DepthStage | null = null;
    let cancelled = false;
    let visible = false;
    const finePointer = window.matchMedia(MQ.finePointer).matches;

    const measure = () => {
      if (!stage || !visible || driver !== "viewport") return;
      const rect = box.getBoundingClientRect();
      stage.setScroll(clamp01((window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
    };

    const boot = async () => {
      const image = box.querySelector("img");
      if (!image) return;
      try {
        if (!image.complete || !image.naturalWidth) {
          await new Promise<void>((resolve, reject) => {
            image.addEventListener("load", () => resolve(), { once: true });
            image.addEventListener("error", () => reject(new Error("image")), { once: true });
          });
        }
        // Same file the browser already chose, from cache, but without srcset:
        // its natural size is then the real pixel size the texture needs.
        const picture = new window.Image();
        picture.src = image.currentSrc || image.src;
        const depth = new window.Image();
        depth.src = depthSrc;
        await Promise.all([picture.decode(), depth.decode()]);
        const { DepthStage: Stage } = await import("./depth-stage");
        if (cancelled) return;
        stage = new Stage({
          canvas,
          image: picture,
          depth,
          focus,
          light: !finePointer,
          strength,
          dolly,
          truck,
          onContextLost: () => {
            box.dataset.gl = "off";
          },
        });
      } catch {
        // No WebGL, a blocked context, or a failed download: keep the image.
        stage = null;
        return;
      }
      if (visible) stage.start();
      measure();
      box.dataset.gl = "on";
    };

    // Fetch three.js and the depth map only when the picture is approaching.
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        approach.disconnect();
        void boot();
      },
      { rootMargin: "120% 0px" },
    );
    approach.observe(box);

    // Render only while on screen.
    const presence = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        stage?.start();
        measure();
      } else {
        stage?.stop();
      }
    });
    presence.observe(box);

    const onPointer = (event: PointerEvent) => {
      if (!stage || !visible) return;
      const rect = box.getBoundingClientRect();
      stage.setPointer(
        Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1)),
        Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1)),
      );
    };
    const onExternal = (event: Event) => {
      stage?.setScroll(clamp01((event as CustomEvent<number>).detail));
    };
    const resize = new ResizeObserver(() => stage?.resize());
    resize.observe(box);

    window.addEventListener("scroll", measure, { passive: true });
    if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });
    box.addEventListener(DEPTH_PROGRESS_EVENT, onExternal);

    return () => {
      cancelled = true;
      approach.disconnect();
      presence.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("pointermove", onPointer);
      box.removeEventListener(DEPTH_PROGRESS_EVENT, onExternal);
      stage?.dispose();
      stage = null;
      box.dataset.gl = "off";
    };
  }, [depthSrc, strength, dolly, truck, driver, focus]);

  return (
    <div ref={boxRef} className={cn("depth-photo", className)} data-gl="off" data-depth={depthSrc ? "true" : undefined}>
      <Image
        src={still.src}
        alt={still.alt}
        width={still.width}
        height={still.height}
        sizes={sizes}
        quality={75}
        style={{ objectPosition: `${focus * 100}% 50%` }}
        loading={eager ? "eager" : "lazy"}
      />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
