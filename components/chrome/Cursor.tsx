"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const LABELS: Record<string, string> = {
  open: "open",
  visit: "visit",
  talk: "talk",
  view: "view",
};

/** Custom cursor: brass dot + lagged ring that grows and labels over targets. */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;
    document.documentElement.dataset.cursorOn = "";

    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });

    let shown = false;
    const onMove = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        gsap.to([dot, ring], { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };

    let baseScale = 1;
    const setMode = (mode: "idle" | "hover" | "labeled", text = "", accent?: string) => {
      label.textContent = text;
      baseScale = mode === "labeled" ? 2.9 : mode === "hover" ? 1.7 : 1;
      const glow = accent || "#4dffa0";
      gsap.to(ring, {
        scale: baseScale,
        backgroundColor: mode === "labeled" ? `${glow}24` : "rgba(77,255,160,0)",
        borderColor: mode === "labeled" ? glow : "rgba(244,233,208,0.65)",
        duration: 0.35,
        ease: "power3.out",
      });
      gsap.to(label, {
        autoAlpha: mode === "labeled" ? 1 : 0,
        color: glow,
        duration: 0.2,
      });
      gsap.to(dot, { scale: mode === "labeled" ? 0 : 1, duration: 0.25 });
    };

    const onOver = (e: Event) => {
      const t = e.target as HTMLElement;
      const labeled = t.closest<HTMLElement>("[data-cursor]");
      if (labeled) {
        setMode(
          "labeled",
          LABELS[labeled.dataset.cursor || ""] || labeled.dataset.cursor || "",
          t.closest<HTMLElement>("[data-accent]")?.dataset.accent
        );
        return;
      }
      if (t.closest("a, button, [role='button']")) {
        setMode("hover");
        return;
      }
      setMode("idle");
    };

    const onDown = () =>
      gsap.to(ring, { scale: baseScale * 0.8, duration: 0.15, ease: "power2.out" });
    const onUp = () =>
      gsap.to(ring, { scale: baseScale, duration: 0.3, ease: "back.out(2.5)" });
    const onLeaveWindow = (e: MouseEvent) => {
      if (!e.relatedTarget) gsap.to([dot, ring], { autoAlpha: 0, duration: 0.3 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, true);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("mouseout", onLeaveWindow);

    return () => {
      delete document.documentElement.dataset.cursorOn;
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseover", onOver, true);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseout", onLeaveWindow);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden="true">
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
        style={{ background: "var(--color-gold)" }}
      />
      <div
        ref={ringRef}
        className="absolute left-0 top-0 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border opacity-0"
        style={{ borderColor: "rgba(244,233,208,0.65)" }}
      >
        <span
          ref={labelRef}
          className="hand text-[8.5px] lowercase opacity-0"
          style={{ color: "var(--color-neon)" }}
        />
      </div>
    </div>
  );
}
