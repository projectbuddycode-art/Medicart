"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

let registered = false;

/** GSAP with ScrollTrigger registered exactly once. */
export function getGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    // Phone address bars resize the viewport constantly; recalculating every
    // pinned section each time causes visible jumps.
    ScrollTrigger.config({ ignoreMobileResize: true });
    gsap.defaults({ ease: "power3.out", duration: 1.2 });
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Media queries that decide which rendering strategy a scene uses. */
export const MQ = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  /** Phones and portrait tablets get the simpler, dedicated composition. */
  portrait: "(orientation: portrait), (max-width: 767px)",
  /** Collection stacks the heading above the walking niches on short frames too. */
  collectionStack: "(orientation: portrait), (max-width: 767px)",
  /** Pointer that can hover: the only case where cursor parallax makes sense. */
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;

function subscribe(query: string) {
  return (onChange: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  };
}

/**
 * Live media query. Returns `null` on the server and during hydration so that
 * markup never depends on a guess about the visitor's device.
 */
export function useMediaQuery(query: string): boolean | null {
  return useSyncExternalStore(
    subscribe(query),
    () => window.matchMedia(query).matches,
    () => null,
  );
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

/** True when the visitor has asked for less data or is on a very slow link. */
export function prefersLightMedia(): boolean {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (!connection) return false;
  return Boolean(connection.saveData) || /(^|-)2g$/.test(connection.effectiveType ?? "");
}

/**
 * Whether depth-mapped photographs should be drawn with WebGL here. Phones are
 * included; only devices that ask for less, or plainly have less, are not.
 */
export function canRenderDepth(): boolean {
  if (window.matchMedia(MQ.reducedMotion).matches || prefersLightMedia()) return false;
  const { deviceMemory } = navigator as Navigator & { deviceMemory?: number };
  if (deviceMemory !== undefined && deviceMemory < 4) return false;
  return !(navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);
}

export function clamp01(value: number) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}
