import { useEffect, useRef, type RefObject } from "react";
import { readPalette } from "./palette";
import { chooseQuality, readEnvironment } from "./quality";

interface NotFoundSceneProps {
  /** The page element: carries the background colour and receives pointer events. */
  pageRef: RefObject<HTMLElement | null>;
  /** An element painted in the brand colour (the Home button), used to read the theme. */
  accentRef: RefObject<HTMLElement | null>;
  /** Called when the live scene is showing (true) or has stopped (false). */
  onLiveChange: (live: boolean) => void;
}

/**
 * Hosts the animated water backdrop. It renders an empty box on the server and on
 * first paint; on the client it decides whether the animation is allowed, loads
 * three.js with a dynamic import (so it is never in the main bundle) and mounts the
 * scene. Anything that goes wrong leaves the static CSS backdrop in place.
 */
export function NotFoundScene({ pageRef, accentRef, onLiveChange }: NotFoundSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const page = pageRef.current;
    const accent = accentRef.current;
    if (!host || !page || !accent) return;

    let scene: { setPalette: (p: ReturnType<typeof readPalette>) => void; dispose: () => void } | null =
      null;
    let cancelled = false;
    let stopWatching: (() => void) | null = null;

    const stop = () => {
      stopWatching?.();
      stopWatching = null;
      scene?.dispose();
      scene = null;
      onLiveChange(false);
    };

    const start = () => {
      if (scene || cancelled) return;
      const quality = chooseQuality(readEnvironment());
      if (quality.mode === "static") return;
      void import("./tideScene")
        .then(({ mountTideScene }) => {
          if (cancelled || scene) return;
          scene = mountTideScene({
            container: host,
            eventTarget: page,
            quality,
            palette: readPalette(page, accent),
            onFirstFrame: () => onLiveChange(true),
            onGiveUp: stop,
          });
          stopWatching = watchTheme(page, accent, () => scene?.setPalette(readPalette(page, accent)));
        })
        .catch(() => stop());
    };

    // Let the first paint (heading and buttons) finish before loading the animation.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idleHandle = hasIdle
      ? window.requestIdleCallback(start, { timeout: 1200 })
      : window.setTimeout(start, 200);

    // Reduced motion can change while the page is open.
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => (motion.matches ? stop() : start());
    motion.addEventListener("change", onMotionChange);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
      motion.removeEventListener("change", onMotionChange);
      stopWatching?.();
      scene?.dispose();
      scene = null;
    };
  }, [pageRef, accentRef, onLiveChange]);

  return <div ref={hostRef} className="nf-canvas" aria-hidden="true" />;
}

/** Re-read the colours when the app flips light/dark or applies a theme override. */
function watchTheme(page: HTMLElement, accent: HTMLElement, onChange: () => void): () => void {
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      // Wait a frame so CSS transitions on the colour have settled to their target.
      frame = requestAnimationFrame(onChange);
    });
  };
  const observer = new MutationObserver(schedule);
  const attributes = ["class", "style", "data-theme", "data-rdp-theme", "data-rdp-mode", "data-contrast"];
  observer.observe(document.documentElement, { attributes: true, attributeFilter: attributes });
  observer.observe(document.body, { attributes: true, attributeFilter: attributes });
  const dark = window.matchMedia("(prefers-color-scheme: dark)");
  dark.addEventListener("change", schedule);
  void page;
  void accent;
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    dark.removeEventListener("change", schedule);
  };
}
