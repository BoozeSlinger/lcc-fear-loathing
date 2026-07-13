"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import {
  actAt,
  buildWorldTimeline,
  getSnapPoints,
  type ActName,
} from "@/lib/world-timeline";
import HeroScene from "@/components/scenes/HeroScene";
import SuitcaseScene from "@/components/scenes/SuitcaseScene";
import LoungeScene from "@/components/scenes/LoungeScene";
import WarpCanvas from "@/components/WarpCanvas";
import Nav from "@/components/chrome/Nav";
import Progress from "@/components/chrome/Progress";
import Cursor from "@/components/chrome/Cursor";

gsap.registerPlugin(ScrollTrigger, Flip, SplitText, useGSAP);

export default function World() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;
      // Two separate concerns: scroll ergonomics follow viewport size,
      // pointer-driven features follow pointer capability.
      const isMobile = window.innerWidth < 820;
      const finePointer = window.matchMedia("(pointer: fine)").matches;

      // QA / art-direction hook: ?pose=0.47 freezes the world at a progress
      const poseParam = new URLSearchParams(window.location.search).get("pose");
      const pose =
        poseParam != null
          ? Math.min(1, Math.max(0, parseFloat(poseParam) || 0))
          : null;

      // pinned scrollytelling: always start the story from the top
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);

      /* --------------------------------------------- hero drive frames
         Preload the drive sequence and draw it cover-fit onto #hero-canvas.
         The frame index is driven by the master timeline (world-timeline
         ACT 1), so there's no component-owned ScrollTrigger to fight the
         Lenis magnet. No load gate: the preloader wipe covers the fetch and
         drawHeroFrame no-ops on any frame not yet decoded. */
      const DRIVE_FRAMES = 151;
      const HERO_W = 864;
      const HERO_H = 496; // native frame size, for cover-fit source rect
      const heroCanvas = stage.querySelector<HTMLCanvasElement>("#hero-canvas");
      const heroCtx = heroCanvas?.getContext("2d") ?? null;
      let heroFrame = 0;
      const heroImgs: HTMLImageElement[] = [];
      const drawHeroFrame = (index: number) => {
        heroFrame = index;
        if (!heroCanvas || !heroCtx) return;
        const img = heroImgs[index];
        const cw = heroCanvas.width;
        const ch = heroCanvas.height;
        if (!img || !img.complete || !img.naturalWidth || !cw || !ch) return;
        const canvasRatio = cw / ch;
        const imgRatio = HERO_W / HERO_H;
        let sx = 0;
        let sy = 0;
        let sw = HERO_W;
        let sh = HERO_H;
        if (imgRatio > canvasRatio) {
          sw = HERO_H * canvasRatio;
          sx = (HERO_W - sw) / 2;
        } else {
          sh = HERO_W / canvasRatio;
          sy = (HERO_H - sh) / 2;
        }
        heroCtx.clearRect(0, 0, cw, ch);
        heroCtx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
      };
      // onload before src so cached frames still trigger; each frame redraws
      // itself if it's the one currently wanted — covers initial paint, a
      // ?pose= frame that lands late, and frames streaming in during scroll
      for (let i = 0; i < DRIVE_FRAMES; i++) {
        const img = new Image();
        img.onload = () => {
          if (i === heroFrame) drawHeroFrame(heroFrame);
        };
        img.src = `/hero-unzipped/ezgif-frame-${String(i + 1).padStart(3, "0")}.jpg`;
        heroImgs[i] = img;
      }
      const sizeHeroCanvas = () => {
        if (!heroCanvas) return;
        // back the canvas at device resolution so it stays retina-sharp
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        heroCanvas.width = Math.round(heroCanvas.clientWidth * dpr);
        heroCanvas.height = Math.round(heroCanvas.clientHeight * dpr);
        drawHeroFrame(heroFrame);
      };
      sizeHeroCanvas();
      window.addEventListener("resize", sizeHeroCanvas);
      let heroSplit: SplitText | null = null;

      /* ------------------------------------------------ lenis smooth scroll */
      let lenis: Lenis | null = null;
      let raf: ((t: number) => void) | null = null;
      if (pose == null) {
        const l = new Lenis({ duration: 1.15, smoothWheel: true });
        lenis = l;
        l.stop(); // held until the preloader lifts
        // scroll-velocity gives the work cards a physical lean
        const cardSkew = gsap.quickTo("#work-cards", "skewY", {
          duration: 0.5,
          ease: "power2",
        });
        // and makes the hero lurch with the throttle (gain is tunable —
        // higher = more shudder; only visibly reads during the drive)
        const heroThrottle = gsap.quickTo("#hero-zoom", "y", {
          duration: 0.3,
          ease: "power2",
        });
        l.on("scroll", () => {
          ScrollTrigger.update();
          const v = l.velocity || 0;
          cardSkew(gsap.utils.clamp(-1.6, 1.6, v * 0.02));
          heroThrottle(gsap.utils.clamp(-7, 7, v * 0.08));
        });
        raf = (t: number) => l.raf(t * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
      }

      /* ------------------------------------------------ master timeline */
      let lastAct: ActName | null = null;
      const broadcast = (p: number, act: ActName) => {
        window.dispatchEvent(
          new CustomEvent("lcc:progress", { detail: { p, act } })
        );
        if (act !== lastAct) {
          lastAct = act;
          document.body.dataset.act = act;
          window.dispatchEvent(new CustomEvent("lcc:act", { detail: { act } }));
        }
      };
      const build = buildWorldTimeline({
        stage,
        isMobile,
        pose,
        onUpdate: broadcast,
        drawHero: drawHeroFrame,
        driveFrames: DRIVE_FRAMES,
      });
      const st = build.scrollTrigger;
      // pose mode broadcasts once during build, before chrome's passive
      // effects have attached their listeners; echo it after mount
      let poseEcho: ReturnType<typeof setTimeout> | null = null;
      if (pose != null) {
        poseEcho = setTimeout(() => {
          lastAct = null;
          broadcast(pose, actAt(pose * 100));
        }, 80);
      }
      if (process.env.NODE_ENV === "development") {
        (window as unknown as Record<string, unknown>).__lcc = {
          st,
          tl: build.timeline,
          gsap,
          pose: (p: number) => {
            build.timeline.progress(p);
            broadcast(p, actAt(p * 100));
          },
        };
      }

      /* --------------------------------- soft magnet snap, driven by lenis
         (ScrollTrigger's own snap tween fights Lenis's virtual scroll) */
      const snapPoints = getSnapPoints();
      let snapT: ReturnType<typeof setTimeout> | null = null;
      let snapping = false;
      const onLenisScroll = () => {
        if (snapT) clearTimeout(snapT);
        snapT = setTimeout(trySnap, 160);
      };
      const trySnap = () => {
        if (!lenis || !st) return;
        if (snapping || document.documentElement.classList.contains("lenis-stopped"))
          return;
        const p = st.progress;
        for (const point of snapPoints) {
          const d = Math.abs(p - point);
          if (d < 0.02 && d > 0.0004) {
            snapping = true;
            lenis.scrollTo(st.start + point * (st.end - st.start), {
              duration: 0.8,
              easing: (t: number) => 1 - Math.pow(1 - t, 3),
              lock: true,
              onComplete: () => {
                snapping = false;
              },
            });
            return;
          }
        }
      };
      lenis?.on("scroll", onLenisScroll);

      /* ------------------------------------------------ chrome-driven jumps */
      const onGoto = (e: Event) => {
        const { p } = (e as CustomEvent<{ p: number }>).detail;
        if (lenis && st) {
          lenis.scrollTo(st.start + p * (st.end - st.start), {
            duration: 2.4,
            easing: (t: number) =>
              t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
          });
        } else {
          build.timeline.progress(p);
          broadcast(p, actAt(p * 100));
        }
      };
      window.addEventListener("lcc:goto", onGoto);

      /* dialogs pause the world */
      const onLock = () => lenis?.stop();
      const onUnlock = () => lenis?.start();
      window.addEventListener("lcc:lock", onLock);
      window.addEventListener("lcc:unlock", onUnlock);

      /* ------------------------------------------------ pointer parallax */
      let removePointer: (() => void) | undefined;
      if (finePointer) {
        const layers = gsap.utils
          .toArray<HTMLElement>(stage.querySelectorAll("[data-depth]"))
          .map((el) => ({
            depth: parseFloat(el.dataset.depth || "0"),
            x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
            y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
          }));
        const tilts = gsap.utils
          .toArray<HTMLElement>(stage.querySelectorAll("[data-tilt]"))
          .map((el) => ({
            rx: gsap.quickTo(el, "rotationX", { duration: 1.1, ease: "power2" }),
            ry: gsap.quickTo(el, "rotationY", { duration: 1.1, ease: "power2" }),
          }));
        const onMove = (e: PointerEvent) => {
          const nx = (e.clientX / window.innerWidth) * 2 - 1;
          const ny = (e.clientY / window.innerHeight) * 2 - 1;
          for (const l of layers) {
            l.x(nx * l.depth);
            l.y(ny * l.depth * 0.6);
          }
          for (const t of tilts) {
            t.ry(nx * 2.4);
            t.rx(ny * -1.6);
          }
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        removePointer = () => window.removeEventListener("pointermove", onMove);
      }

      /* ------------------------------------------------ idle motion, act-gated */
      const floats = gsap.timeline({ repeat: -1, yoyo: true, paused: true });
      stage.querySelectorAll<HTMLElement>(".obj-inner").forEach((el, i) => {
        floats.to(
          el,
          { y: -7 - i, duration: 2 + i * 0.35, ease: "sine.inOut" },
          i * 0.3
        );
      });
      const vial = gsap.to("#glow-ai-tools", {
        opacity: 0.9,
        duration: 1.6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });
      const riffle = gsap.to("#obj-illustration .obj-inner", {
        rotation: 1.4,
        duration: 2.8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });
      const smokeA = gsap.to(".smoke-a", {
        xPercent: 18,
        yPercent: -8,
        duration: 26,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });
      const smokeB = gsap.to(".smoke-b", {
        xPercent: -14,
        yPercent: 6,
        duration: 32,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        paused: true,
      });
      const flicker = gsap.timeline({ repeat: -1, repeatRefresh: true, paused: true });
      flicker
        .to("#sign-glow", {
          opacity: () => gsap.utils.random(0.35, 0.75),
          duration: () => gsap.utils.random(0.05, 0.35),
        })
        .to("#sign-glow", {
          opacity: 1,
          duration: () => gsap.utils.random(0.05, 0.2),
        })
        .to({}, { duration: () => gsap.utils.random(0.9, 3.2) });

      const gate = (act: ActName) => {
        const caseOn = act === "case" || act === "warp";
        const loungeOn = act === "lounge" || act === "works" || act === "outro";
        floats.paused(!caseOn);
        vial.paused(!caseOn);
        riffle.paused(!caseOn);
        smokeA.paused(!loungeOn);
        smokeB.paused(!loungeOn);
        flicker.paused(!loungeOn);
      };
      const onAct = (e: Event) =>
        gate((e as CustomEvent<{ act: ActName }>).detail.act);
      window.addEventListener("lcc:act", onAct);
      gate(actAt((pose ?? 0) * 100));

      /* ------------------------------------------------ intro reveal */
      if (pose == null) {
        gsap.set("#hero-zoom", { scale: 1.1 });
        gsap.set(".hl-line", { y: 34, autoAlpha: 0 });
        gsap.set("#cue", { autoAlpha: 0 });
        gsap.set("header", { y: -18, autoAlpha: 0 });
        gsap.set("#road-progress", { autoAlpha: 0 });
      }
      const onReveal = () => {
        lenis?.start();
        // split the hero lines into words for a staggered editorial rise;
        // set the container visible and the words hidden in one sync block
        // (no paint between) so nothing flashes before the timeline plays
        heroSplit = new SplitText(".hl-line", { type: "words" });
        gsap.set(".hl-line", { autoAlpha: 1, y: 0 });
        gsap.set(heroSplit.words, { yPercent: 120, autoAlpha: 0 });
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .to("#hero-zoom", { scale: 1, duration: 1.7, ease: "power2.out" }, 0)
          .to("header", { y: 0, autoAlpha: 1, duration: 0.8 }, 0.25)
          .to(
            heroSplit.words,
            { yPercent: 0, autoAlpha: 1, duration: 0.9, stagger: 0.05 },
            0.4
          )
          .to("#road-progress", { autoAlpha: 1, duration: 0.8 }, 0.9)
          .to("#cue", { autoAlpha: 0.75, duration: 0.8 }, 1.2);
      };
      window.addEventListener("lcc:reveal", onReveal);

      return () => {
        window.removeEventListener("lcc:goto", onGoto);
        window.removeEventListener("lcc:lock", onLock);
        window.removeEventListener("lcc:unlock", onUnlock);
        window.removeEventListener("lcc:act", onAct);
        window.removeEventListener("lcc:reveal", onReveal);
        removePointer?.();
        lenis?.off("scroll", onLenisScroll);
        window.removeEventListener("resize", sizeHeroCanvas);
        if (snapT) clearTimeout(snapT);
        if (poseEcho) clearTimeout(poseEcho);
        if (raf) gsap.ticker.remove(raf);
        heroSplit?.revert();
        lenis?.destroy();
        build.kill();
        delete document.body.dataset.act;
      };
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef}>
      <div
        ref={stageRef}
        id="stage"
        role="region"
        aria-label="Last Call Collective, one continuous drive from the desert to the Lizard Lounge"
        className="relative h-[100svh] overflow-hidden bg-ink"
      >
        <HeroScene />
        <div
          id="blackout"
          className="pointer-events-none absolute inset-0 z-[14] bg-ink"
          aria-hidden="true"
        />
        <SuitcaseScene />
        <LoungeScene />
        <WarpCanvas />
        <div className="vignette absolute inset-0 z-[42]" aria-hidden="true" />
      </div>
      <div className="grain" aria-hidden="true" />
      <Nav />
      <Progress />
      <Cursor />
    </div>
  );
}
