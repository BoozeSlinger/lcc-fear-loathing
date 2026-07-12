"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import type { Service } from "@/content/services";
import { SITE } from "@/content/site";

gsap.registerPlugin(Flip);

type Payload = { service: Service; source: HTMLElement } | null;

/**
 * In-world service detail: the case object FLIPs out of the foam into a
 * dialog. Continuity, not a page jump. Esc / backdrop / close returns it.
 */
export default function ServiceOverlay({
  payload,
  onClose,
}: {
  payload: Payload;
  onClose: () => void;
}) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);

  useEffect(() => {
    if (!payload) return;
    closingRef.current = false;
    const { source } = payload;
    window.dispatchEvent(new Event("lcc:lock"));
    const prevFocus = document.activeElement as HTMLElement | null;

    // FLIP: overlay art starts exactly over the object in the foam
    const img = imgRef.current!;
    gsap.set(source, { opacity: 0 });
    Flip.fit(img, source, { scale: true });
    gsap.to(img, {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      duration: 0.65,
      ease: "power3.inOut",
    });
    gsap.fromTo(
      backdropRef.current,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.45, ease: "power2.out" }
    );
    gsap.fromTo(
      panelRef.current!.querySelectorAll(".ov-stagger"),
      { autoAlpha: 0, y: 26 },
      { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, delay: 0.25, ease: "power3.out" }
    );

    closeRef.current?.focus();

    const close = () => {
      if (closingRef.current) return;
      closingRef.current = true;
      gsap.to(panelRef.current!.querySelectorAll(".ov-stagger"), {
        autoAlpha: 0,
        y: 14,
        duration: 0.25,
        ease: "power2.in",
      });
      // FLIP back into the foam
      Flip.fit(img, source, {
        scale: true,
        duration: 0.55,
        ease: "power3.inOut",
      });
      gsap.to(backdropRef.current, {
        autoAlpha: 0,
        duration: 0.4,
        delay: 0.25,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(source, { opacity: 1 });
          window.dispatchEvent(new Event("lcc:unlock"));
          prevFocus?.focus?.();
          onClose();
        },
      });
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === "Tab") {
        // simple focus trap
        const focusables = panelRef.current!.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])"
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);

    const backdrop = backdropRef.current!;
    const onBackdrop = (e: MouseEvent) => {
      if (e.target === backdrop) close();
    };
    backdrop.addEventListener("mousedown", onBackdrop);

    // expose close to the button via dataset handler
    const closeBtn = closeRef.current!;
    closeBtn.addEventListener("click", close);

    return () => {
      document.removeEventListener("keydown", onKey);
      backdrop.removeEventListener("mousedown", onBackdrop);
      closeBtn.removeEventListener("click", close);
      // safety: if unmounted without close animation
      gsap.set(source, { opacity: 1 });
      window.dispatchEvent(new Event("lcc:unlock"));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload]);

  if (!payload) return null;
  const { service } = payload;

  return createPortal(
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[55] flex items-center justify-center bg-ink/85 p-4 opacity-0 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="svc-ov-title"
    >
      <div
        ref={panelRef}
        className="glass-panel relative grid w-[min(94vw,860px)] items-center gap-6 p-6 md:grid-cols-[1fr_1.1fr] md:gap-10 md:p-10"
      >
        <button
          ref={closeRef}
          type="button"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-cream/20 text-cream transition-colors hover:border-cream/60"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="relative grid place-items-center">
          <span
            className="pointer-events-none absolute inset-[-8%] rounded-full"
            style={{
              background: `radial-gradient(closest-side, ${service.accent}40, transparent 70%)`,
              filter: "blur(10px)",
            }}
            aria-hidden="true"
          />
          <img
            ref={imgRef}
            src={service.object}
            alt=""
            className="relative w-[min(58vw,340px)] will-change-transform"
            draggable={false}
          />
        </div>

        <div>
          <p className="ov-stagger hand text-[14px]" style={{ color: service.accent }}>
            {service.tag}
          </p>
          <h2
            id="svc-ov-title"
            className="ov-stagger display mt-2 text-cream"
            style={{ fontSize: "clamp(28px, 3.6vw, 46px)" }}
          >
            {service.label}
          </h2>
          <p className="ov-stagger mt-3 max-w-[46ch] text-[15px] leading-relaxed text-cream-dim">
            {service.tagline}
          </p>
          <ul className="ov-stagger mt-5 space-y-3">
            {service.points.map((pt) => (
              <li key={pt} className="flex gap-3 text-[14px] leading-snug text-cream/90">
                <span style={{ color: service.accent }} aria-hidden="true">
                  ✶
                </span>
                {pt}
              </li>
            ))}
          </ul>
          <div className="ov-stagger mt-8">
            <a
              className="btn-neon"
              href={`mailto:${SITE.email}?subject=${encodeURIComponent(
                `Last Call: ${service.label}`
              )}`}
              data-cursor="talk"
            >
              Start this conversation <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
