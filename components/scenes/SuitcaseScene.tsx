"use client";

import { useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { SERVICES, type Service } from "@/content/services";
import { COPY } from "@/content/site";
import ServiceOverlay from "@/components/overlay/ServiceOverlay";

/**
 * Act 4: the case rises, opens, and four service objects live in the foam.
 * The scrubbed rise/open/reveal lives in lib/world-timeline.ts; this file owns
 * the event-driven interactivity (hover lift + panel, keyboard nav, overlay).
 *
 * Add a service: content/services.ts + a slot below.
 */
const OBJECT_SLOTS: Record<Service["slug"], { left: number; top: number; w: number }> = {
  "custom-websites": { left: 28, top: 48.5, w: 17 },
  "ai-tools": { left: 42.8, top: 43.4, w: 16 },
  "illustration": { left: 55.8, top: 45.7, w: 17.5 },
  "seo-geo": { left: 70, top: 43.5, w: 16.5 },
};

export default function SuitcaseScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const panelInnerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState<Service | null>(null);
  const [open, setOpen] = useState<{ service: Service; source: HTMLElement } | null>(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  const { contextSafe } = useGSAP({ scope: sceneRef });

  const showPanel = contextSafe((svc: Service) => {
    setActive(svc);
    gsap.to(panelInnerRef.current, {
      autoAlpha: 1,
      x: 0,
      duration: 0.5,
      ease: "power3.out",
    });
  });

  const hidePanel = contextSafe(() => {
    gsap.to(panelInnerRef.current, {
      autoAlpha: 0,
      x: 28,
      duration: 0.35,
      ease: "power2.in",
    });
  });

  // if the user scrolls on into the warp while still hovering, tidy up
  useEffect(() => {
    const onAct = (e: Event) => {
      const act = (e as CustomEvent<{ act: string }>).detail.act;
      if (act !== "case") {
        hidePanel();
        btnRefs.current.forEach((b) => {
          if (!b) return;
          gsap.to(b.querySelector(".obj-hover"), {
            y: 0,
            scale: 1,
            rotation: 0,
            rotationX: 0,
            rotationY: 0,
            opacity: 1,
            duration: 0.4,
          });
        });
      }
    };
    window.addEventListener("lcc:act", onAct);
    return () => window.removeEventListener("lcc:act", onAct);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lift = contextSafe((i: number, on: boolean) => {
    const btn = btnRefs.current[i];
    if (!btn) return;
    const hover = btn.querySelector(".obj-hover");
    const glow = btn.querySelector(".obj-glow");
    const shadow = btn.querySelector(".obj-shadow");
    gsap.to(hover, {
      y: on ? -14 : 0,
      scale: on ? 1.09 : 1,
      duration: on ? 0.45 : 0.6,
      ease: on ? "power3.out" : "elastic.out(1, 0.45)",
    });
    gsap.to(glow, { opacity: on ? 1 : 0.35, duration: 0.4 });
    gsap.to(shadow, {
      opacity: on ? 0.85 : 0.55,
      scaleX: on ? 1.15 : 1,
      duration: 0.4,
    });
    // siblings recede a touch
    btnRefs.current.forEach((other, j) => {
      if (!other || j === i) return;
      gsap.to(other.querySelector(".obj-hover"), {
        opacity: on ? 0.55 : 1,
        scale: on ? 0.97 : 1,
        duration: 0.45,
        ease: "power2.out",
      });
    });
  });

  const tiltToward = contextSafe((i: number, e: React.PointerEvent) => {
    const btn = btnRefs.current[i];
    if (!btn || isTouch) return;
    const r = btn.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    gsap.to(btn.querySelector(".obj-hover"), {
      rotation: nx * 4,
      rotationY: nx * 10,
      rotationX: ny * -8,
      transformPerspective: 700,
      duration: 0.5,
      ease: "power2.out",
    });
  });

  const untilt = contextSafe((i: number) => {
    const btn = btnRefs.current[i];
    if (!btn) return;
    gsap.to(btn.querySelector(".obj-hover"), {
      rotation: 0,
      rotationY: 0,
      rotationX: 0,
      duration: 0.7,
      ease: "elastic.out(1, 0.5)",
    });
  });

  const onKeyNav = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const idx = btnRefs.current.findIndex((b) => b === document.activeElement);
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const next = (idx + dir + SERVICES.length) % SERVICES.length;
    btnRefs.current[next]?.focus();
  };

  const openService = (svc: Service, i: number) => {
    const btn = btnRefs.current[i];
    const img = btn?.querySelector("img");
    if (!btn || !img) return;
    setOpen({ service: svc, source: img as HTMLElement });
  };

  return (
    <div ref={sceneRef} id="scene-case" className="scene z-20">
      {/* section title */}
      <div id="case-title" className="absolute inset-x-0 top-[7%] text-center">
        <p className="kicker text-gold/90">{COPY.caseKicker}</p>
        <h2 className="display title-ca mt-3 text-cream" style={{ fontSize: "clamp(30px, 4.6vw, 62px)" }}>
          {COPY.caseTitle}
        </h2>
        <p className="hand mt-3 text-cream-dim" style={{ fontSize: "clamp(12px, 1.1vw, 16px)" }}>
          {COPY.caseSub}
        </p>
      </div>

      {/* the case */}
      <div
        id="case-space"
        className="absolute inset-0 grid place-items-center"
        style={{ perspective: "1400px" }}
      >
        <div
          id="case-group"
          data-tilt
          className="relative mt-[2vh] md:mt-[6vh]"
          style={{
            width: "min(96vw, 92vh)",
            aspectRatio: "1600 / 1166",
            transformStyle: "preserve-3d",
          }}
        >
          <img
            src="/scenes/suitcase/case_base.webp"
            alt=""
            className="absolute inset-0 h-full w-full select-none"
            draggable={false}
          />
          {/* interior darkness over the foam wells, lifts as the lid opens */}
          <div
            id="case-shade"
            className="pointer-events-none absolute"
            style={{
              left: "26%",
              top: "38%",
              width: "56%",
              height: "28%",
              background:
                "radial-gradient(75% 80% at 50% 50%, rgba(10,4,8,0.7), rgba(10,4,8,0.25) 70%, transparent)",
              filter: "blur(8px)",
              transform: "rotate(-9deg)",
            }}
            aria-hidden="true"
          />
          {/* light sweep across the felt as the lid passes open */}
          <div
            id="case-sweep"
            className="pointer-events-none absolute"
            style={{
              left: "24%",
              top: "34%",
              width: "60%",
              height: "34%",
              background:
                "linear-gradient(115deg, transparent 32%, rgba(255,225,170,0.45) 48%, transparent 62%)",
              mixBlendMode: "screen",
              transform: "rotate(-9deg)",
            }}
            aria-hidden="true"
          />
          <img
            id="case-lid"
            src="/scenes/suitcase/case_lid.webp"
            alt=""
            className="absolute inset-0 h-full w-full select-none"
            draggable={false}
          />

          {/* the four instruments */}
          <div
            role="group"
            aria-label="Services in the case"
            className="absolute inset-0"
            onKeyDown={onKeyNav}
          >
            {SERVICES.map((svc, i) => {
              const slot = OBJECT_SLOTS[svc.slug];
              return (
                <button
                  key={svc.slug}
                  id={`obj-${svc.slug}`}
                  ref={(el) => {
                    btnRefs.current[i] = el;
                  }}
                  className="case-obj absolute"
                  style={{
                    left: `${slot.left}%`,
                    top: `${slot.top}%`,
                    width: `${slot.w}%`,
                  }}
                  aria-label={`${svc.label}. ${svc.tagline}`}
                  data-cursor={isTouch ? undefined : "open"}
                  data-accent={svc.accent}
                  onPointerEnter={() => {
                    if (isTouch) return;
                    lift(i, true);
                    showPanel(svc);
                  }}
                  onPointerLeave={() => {
                    if (isTouch) return;
                    lift(i, false);
                    untilt(i);
                    hidePanel();
                  }}
                  onPointerMove={(e) => tiltToward(i, e)}
                  onFocus={() => {
                    lift(i, true);
                    showPanel(svc);
                  }}
                  onBlur={() => {
                    lift(i, false);
                    untilt(i);
                    hidePanel();
                  }}
                  onClick={() => openService(svc, i)}
                >
                  <span className="obj-hover relative block will-change-transform">
                    <span
                      id={`glow-${svc.slug}`}
                      className="obj-glow pointer-events-none absolute inset-[-18%] rounded-full"
                      style={{
                        background: `radial-gradient(closest-side, ${svc.accent}55, transparent 72%)`,
                        opacity: 0.35,
                        filter: "blur(6px)",
                      }}
                      aria-hidden="true"
                    />
                    <span className="obj-inner relative block">
                      <img
                        src={svc.object}
                        alt=""
                        className="relative w-full select-none"
                        draggable={false}
                        loading="lazy"
                      />
                    </span>
                    <span
                      className="obj-shadow pointer-events-none absolute left-1/2 top-[96%] h-[12%] w-[70%] -translate-x-1/2 rounded-[50%]"
                      style={{
                        background: "radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,0.7), transparent 70%)",
                        opacity: 0.55,
                      }}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="lug-tag">{svc.tag}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* hover hint */}
      <p
        id="case-hint"
        className="absolute inset-x-0 bottom-[11%] px-6 text-center text-cream-dim md:bottom-[6%]"
        style={{ fontSize: "clamp(11px, 0.95vw, 14px)", letterSpacing: "0.18em" }}
        aria-hidden="true"
      >
        {isTouch ? COPY.caseHintTouch : COPY.caseHint}
      </p>

      {/* hover service panel (visual affordance; full info lives in the overlay) */}
      {!isTouch && (
        <div
          className="pointer-events-none absolute right-[4vw] top-1/2 z-10 w-[min(320px,34vw)] -translate-y-1/2"
          aria-hidden="true"
        >
          <div
            ref={panelInnerRef}
            className="glass-panel p-6 opacity-0"
            style={{
              transform: "translateX(28px)",
              visibility: "hidden",
              borderLeft: active ? `2px solid ${active.accent}88` : undefined,
            }}
          >
            {active && (
              <>
                <p className="hand text-[13px]" style={{ color: active.accent }}>
                  {active.tag}
                </p>
                <h3 className="display mt-2 text-[26px] text-cream">{active.label}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-cream-dim">
                  {active.tagline}
                </p>
                <ul className="mt-4 space-y-2">
                  {active.points.map((pt) => (
                    <li key={pt} className="flex gap-2 text-[13px] leading-snug text-cream/85">
                      <span style={{ color: active.accent }}>✶</span>
                      {pt}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-[11px] uppercase tracking-[0.22em] text-cream-dim/80">
                  Press to open
                </p>
              </>
            )}
          </div>
        </div>
      )}

      <ServiceOverlay
        payload={open}
        onClose={() => {
          const src = open?.source.closest("button");
          setOpen(null);
          (src as HTMLElement | null)?.focus();
        }}
      />
    </div>
  );
}
