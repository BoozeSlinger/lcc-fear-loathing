"use client";

import { useEffect, useRef } from "react";

/**
 * Host for the WebGL melt. The container exists from first paint (so the
 * master timeline can tween its opacity); three.js itself is code-split and
 * only fetched once the visitor is most of the way to the warp. If WebGL is
 * unavailable the DOM crossfade beneath simply shows instead.
 */
export default function WarpCanvas() {
  const ref = useRef<HTMLDivElement>(null);
  const disposeRef = useRef<(() => void) | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const onProgress = (e: Event) => {
      const { p } = (e as CustomEvent<{ p: number }>).detail;
      if (p > 0.42 && !startedRef.current) {
        startedRef.current = true;
        import("@/lib/warp-engine").then(async (m) => {
          if (!ref.current) return;
          disposeRef.current = await m.initWarp(ref.current);
        });
      }
    };
    window.addEventListener("lcc:progress", onProgress);
    return () => {
      window.removeEventListener("lcc:progress", onProgress);
      disposeRef.current?.();
    };
  }, []);

  return (
    <div
      ref={ref}
      id="warp-wrap"
      className="pointer-events-none absolute inset-0 z-40"
      style={{ opacity: 0, visibility: "hidden" }}
      aria-hidden="true"
    />
  );
}
