"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

const ACT_ONE_ASSETS = [
  "/scenes/hero/sky.webp",
  "/scenes/hero/mountains.webp",
  "/scenes/hero/mid.webp",
  "/scenes/hero/car.webp",
  "/scenes/hero/foreground.webp",
  "/scenes/hero/logo.webp",
];

/**
 * Cold open: a fuel gauge fills as Act 1 decodes, then the curtain lifts.
 * Dispatches "lcc:reveal" (World starts Lenis + plays the intro) mid-wipe.
 */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let alive = true;
    const started = performance.now();
    let loaded = 0;

    const bump = () => {
      loaded += 1;
      if (alive) setPct(loaded / ACT_ONE_ASSETS.length);
    };

    const jobs = ACT_ONE_ASSETS.map((src) => {
      const img = new Image();
      img.src = src;
      return img
        .decode()
        .catch(() => undefined)
        .then(bump);
    });

    const MIN_SHOW = 950;
    const MAX_WAIT = 5000;

    Promise.race([
      Promise.allSettled(jobs),
      new Promise((r) => setTimeout(r, MAX_WAIT)),
    ]).then(() => {
      const wait = Math.max(0, MIN_SHOW - (performance.now() - started));
      setTimeout(() => {
        if (!alive) return;
        setPct(1);
        gsap
          .timeline()
          .add(() => window.dispatchEvent(new Event("lcc:reveal")), "+=0.4")
          .to(overlayRef.current, {
            yPercent: -100,
            duration: 0.9,
            ease: "power4.inOut",
          })
          .add(onDone);
      }, wait);
    });

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // gauge needle sweeps E -> F
  const angle = -64 + pct * 128;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-7 bg-ink"
      aria-label="Loading"
      role="status"
    >
      <svg width="220" height="128" viewBox="0 0 220 128" aria-hidden="true">
        {/* dial arc */}
        <path
          d="M30 108 A88 88 0 0 1 190 108"
          fill="none"
          stroke="rgba(244,233,208,0.18)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* ticks */}
        {Array.from({ length: 9 }).map((_, i) => {
          const a = (-64 + i * 16) * (Math.PI / 180);
          const x1 = 110 + Math.sin(a) * 80;
          const y1 = 108 - Math.cos(a) * 80;
          const x2 = 110 + Math.sin(a) * (i % 4 === 0 ? 68 : 74);
          const y2 = 108 - Math.cos(a) * (i % 4 === 0 ? 68 : 74);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={i % 4 === 0 ? "rgba(244,233,208,0.7)" : "rgba(244,233,208,0.3)"}
              strokeWidth={i % 4 === 0 ? 3 : 2}
              strokeLinecap="round"
            />
          );
        })}
        <text x="26" y="126" fill="rgba(244,233,208,0.8)" fontSize="13" fontFamily="var(--font-body)">
          E
        </text>
        <text x="186" y="126" fill="rgba(77,255,160,0.9)" fontSize="13" fontFamily="var(--font-body)">
          F
        </text>
        {/* needle */}
        <g
          ref={needleRef}
          style={{
            transform: `rotate(${angle}deg)`,
            transformOrigin: "110px 108px",
            transition: "transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          <line x1="110" y1="108" x2="110" y2="34" stroke="var(--color-rust)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="110" cy="108" r="7" fill="var(--color-gold)" />
        </g>
      </svg>

      <div className="text-center">
        <p className="display text-[19px] tracking-[0.06em] text-cream">
          LAST CALL <span className="text-gold">✶</span> COLLECTIVE
        </p>
        <p className="hand mt-3 text-[13px] text-amber">
          filling the tank <span className="tabular-nums">{Math.round(pct * 100)}%</span>
        </p>
      </div>
    </div>
  );
}
