"use client";

import { useEffect, useRef, useState } from "react";
import { NAV_TARGETS, type ActName } from "@/lib/world-timeline";

const ACT_LABEL: Record<ActName, string> = {
  drive: "the drive",
  sign: "the sign",
  case: "the kit",
  warp: "bat country",
  lounge: "the lounge",
  works: "select works",
  outro: "last call",
};

/** In-world progress: a desert road line that goes neon after the warp. */
export default function Progress() {
  const fillRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState<ActName>("drive");

  useEffect(() => {
    const onProgress = (e: Event) => {
      const { p } = (e as CustomEvent<{ p: number }>).detail;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`;
      if (markerRef.current)
        markerRef.current.style.left = `${(p * 100).toFixed(3)}%`;
    };
    const onAct = (e: Event) =>
      setAct((e as CustomEvent<{ act: ActName }>).detail.act);
    window.addEventListener("lcc:progress", onProgress);
    window.addEventListener("lcc:act", onAct);
    return () => {
      window.removeEventListener("lcc:progress", onProgress);
      window.removeEventListener("lcc:act", onAct);
    };
  }, []);

  const neon = act === "lounge" || act === "works" || act === "outro" || act === "warp";

  return (
    <div
      id="road-progress"
      role="navigation"
      aria-label="Journey progress"
      className="pointer-events-none fixed bottom-8 left-1/2 z-50 w-[min(44vw,500px)] -translate-x-1/2 max-md:w-[72vw]"
    >
      <div className="relative h-3">
        {/* dashed road */}
        <div
          className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 opacity-30"
          style={{
            background:
              "repeating-linear-gradient(90deg, transparent 0 10px, var(--color-cream) 10px 18px)",
          }}
        />
        {/* fill */}
        <div
          ref={fillRef}
          className="absolute inset-x-0 top-1/2 h-[2px] origin-left -translate-y-1/2 transition-[background,box-shadow] duration-700"
          style={{
            transform: "scaleX(0)",
            background: neon
              ? "linear-gradient(90deg, var(--color-gold), var(--color-neon))"
              : "linear-gradient(90deg, var(--color-rust), var(--color-gold))",
            boxShadow: neon ? "0 0 12px rgba(77,255,160,0.8)" : "none",
          }}
        />
        {/* marker */}
        <div
          ref={markerRef}
          className="absolute top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rotate-45 transition-[background,box-shadow] duration-700"
          style={{
            left: "0%",
            background: neon ? "var(--color-neon)" : "var(--color-amber)",
            boxShadow: neon
              ? "0 0 14px rgba(77,255,160,0.9)"
              : "0 0 10px rgba(255,217,160,0.7)",
          }}
        />
        {/* act label rides under the road, clear of the scroll cue */}
        <p
          className="hand absolute -bottom-6 left-0 right-0 text-center text-[11px] transition-colors duration-500"
          style={{ color: neon ? "var(--color-neon)" : "var(--color-amber)" }}
          aria-hidden="true"
        >
          {ACT_LABEL[act]}
        </p>
        {/* act stops */}
        {NAV_TARGETS.map((t) => (
          <button
            key={t.id}
            type="button"
            className="group pointer-events-auto absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${t.p * 100}%` }}
            aria-label={`Jump to ${t.label}`}
            onClick={() =>
              window.dispatchEvent(new CustomEvent("lcc:goto", { detail: { p: t.p } }))
            }
          >
            <span className="absolute left-1/2 top-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cream/50 bg-ink transition-transform duration-300 group-hover:scale-150 group-focus-visible:scale-150" />
          </button>
        ))}
      </div>
    </div>
  );
}
