import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WORKS } from "@/content/works";
import { warpState } from "@/lib/warp-state";

/**
 * THE MASTER TIMELINE
 * -------------------
 * One pinned stage, one scrubbed timeline, 100 "units" of duration where
 * 1 unit = 1% of the total scroll distance. Every beat below is positioned
 * in those units, so retiming an act means changing one number here.
 *
 * Act ranges (units):
 *   DRIVE     0    - 22     desert parallax, headline out by ~8
 *   SETTLE   15    - 24     radial dim in, near planes blur, car dips
 *   SIGN     22.5  - 30     logo title card scales in
 *   HANDOFF  30.5  - 34.5   sign lifts past camera, stage stays dim
 *   CASE     34.5  - 58.5   case rises (34.5-42), thunk settle (42-44.5),
 *                           lid opens (44-50.5), objects rise (49.5-55.5),
 *                           hover dwell (55.5-58.5, snap at 56.5)
 *   WARP     58.5  - 71     push-in (58.5-65), WebGL melt (61.5-70.5),
 *                           DOM crossfade fallback runs beneath
 *   LOUNGE   66.5  - 76     lounge resolves, planes settle, title in
 *   WORKS    76    - 96.6   4 beats, see WORK_BEAT below; dolly pans the bar
 *   OUTRO    95.8  - 100    lounge dims, LAST CALL neon, napkin contact
 */

export type ActName =
  | "drive"
  | "sign"
  | "case"
  | "warp"
  | "lounge"
  | "works"
  | "outro";

export const ACT_RANGES: { name: ActName; start: number; end: number }[] = [
  { name: "drive", start: 0, end: 22 },
  { name: "sign", start: 22, end: 34.5 },
  { name: "case", start: 34.5, end: 58.5 },
  { name: "warp", start: 58.5, end: 70 },
  { name: "lounge", start: 70, end: 76 },
  { name: "works", start: 76, end: 95.8 },
  { name: "outro", start: 95.8, end: 100 },
];

/** Nav targets, as 0..1 progress of the whole scroll. */
export const NAV_TARGETS = [
  { id: "drive", label: "The Drive", p: 0 },
  { id: "case", label: "The Kit", p: 0.485 },
  { id: "lounge", label: "The Lounge", p: 0.73 },
  { id: "outro", label: "Last Call", p: 1 },
] as const;

/** Work beat layout in units. */
export const WORK_BEAT = {
  first: 76.2,
  step: 5.3,
  len: 5.8,
  start(i: number) {
    return this.first + i * this.step;
  },
  /** the point (0..1 progress) where a beat rests, used for snapping */
  dwell(i: number) {
    return (this.start(i) + this.len * 0.62) / 100;
  },
};

/** Soft-magnet snap points (0..1). Snap only pulls when already close. */
export function getSnapPoints(): number[] {
  const pts = [0.565];
  for (let i = 0; i < WORKS.length; i++) pts.push(WORK_BEAT.dwell(i));
  return pts;
}

export function actAt(progressUnits: number): ActName {
  for (const a of ACT_RANGES) {
    if (progressUnits >= a.start && progressUnits < a.end) return a.name;
  }
  return "outro";
}

type BuildOpts = {
  stage: HTMLElement;
  isMobile: boolean;
  /**
   * QA / art-direction hook (?pose=0.47): freeze the world at a progress
   * without any scrolling. Same timeline, no ScrollTrigger, no Lenis.
   */
  pose?: number | null;
  onUpdate: (p: number, act: ActName) => void;
};

export function buildWorldTimeline({ stage, isMobile, pose = null, onUpdate }: BuildOpts) {
  const q = gsap.utils.selector(stage);

  /* ---------------------------------------------------------- initial poses
     Everything the scrubbed timeline later animates gets an explicit initial
     state here, so a fresh load (or a hard scroll jump) always renders
     correctly without fromTo flashes. */

  // hero planes: base scale so parallax offsets never expose canvas edges
  gsap.set(q("#hero-sky, #hero-mountains, #hero-mid, #hero-car, #hero-fg"), {
    scale: 1.06,
    filter: "blur(0px)",
  });
  gsap.set(q("#dim"), { opacity: 0 });
  gsap.set(q("#blackout"), { opacity: 0 });
  gsap.set(q("#titlecard"), { autoAlpha: 0 });
  gsap.set(q("#tc-logo"), { scale: 0.62, yPercent: 8 });
  gsap.set(q("#tc-tagline"), { autoAlpha: 0, y: 26 });

  // suitcase
  gsap.set(q("#scene-case"), { autoAlpha: 0 });
  gsap.set(q("#case-group"), {
    yPercent: 120,
    rotationX: 10,
    transformOrigin: "50% 42%",
  });
  gsap.set(q("#case-lid"), { rotationX: -96, transformOrigin: "50% 51.5%" });
  gsap.set(q("#case-shade"), { opacity: 1 });
  gsap.set(q("#case-sweep"), { opacity: 0 });
  gsap.set(q("#case-title"), { autoAlpha: 0, y: 30 });
  gsap.set(q("#case-hint"), { autoAlpha: 0, y: 14 });
  const objects = q(".case-obj");
  const objStartRot = [-7, 6, -5, 8];
  const objEndRot = [-2, 1.5, -1, 2];
  objects.forEach((el, i) =>
    gsap.set(el, {
      yPercent: 46,
      scale: 0.72,
      autoAlpha: 0,
      rotation: objStartRot[i % 4],
    })
  );
  gsap.set(q(".lug-tag"), { opacity: 0 });

  // warp
  gsap.set(q("#warp-wrap"), { autoAlpha: 0 });
  warpState.p = 0;
  warpState.boost = 0;

  // lounge: planes start pushed-in large, settle on arrival
  gsap.set(q("#scene-lounge"), { autoAlpha: 0 });
  gsap.set(q("#ll-back"), { scale: 1.3, xPercent: 0 });
  gsap.set(q("#ll-booths"), { scale: 1.34, xPercent: 0 });
  gsap.set(q("#ll-fg"), { scale: 1.4, xPercent: 0 });
  gsap.set(q("#lounge-title"), { autoAlpha: 0, y: 44 });
  gsap.set(q("#lounge-dim"), { opacity: 0 });

  // works
  WORKS.forEach((w) => {
    const prop = q(`.work-prop[data-w="${w.slug}"]`);
    const card = q(`.work-card[data-w="${w.slug}"]`);
    gsap.set(card, { autoAlpha: 0, y: 44, scale: 0.95 });
    gsap.set(card[0]?.querySelectorAll(".pp") ?? [], { strokeDashoffset: 1 });
    if (w.reveal === "frame") {
      gsap.set(prop, { yPercent: -160, rotation: -4, autoAlpha: 1 });
    } else if (w.reveal === "cocktail") {
      // vw offsets: the prop is small, so xPercent would barely move it
      gsap.set(prop, { x: "88vw", rotation: 7, autoAlpha: 1 });
    } else {
      gsap.set(prop, {
        yPercent: 70,
        rotationX: 70,
        autoAlpha: 0,
        transformOrigin: "50% 100%",
      });
    }
  });

  // outro
  gsap.set(q(".lc-letter"), { autoAlpha: 0 });
  gsap.set(q("#napkin"), { autoAlpha: 0, y: 90, rotation: 4 });
  gsap.set(q("#outro-meta"), { autoAlpha: 0, y: 20 });

  /* ---------------------------------------------------------- the timeline */

  const endDistance = isMobile ? "+=820%" : "+=1150%";

  const tl = gsap.timeline(
    pose == null
      ? {
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: endDistance,
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            // NOTE: snapping is handled by a Lenis-native magnet in World.tsx;
            // ScrollTrigger's snap tween fights Lenis's virtual scroll target.
            onUpdate: (self) => onUpdate(self.progress, actAt(self.progress * 100)),
          },
        }
      : { defaults: { ease: "none" }, paused: true }
  );

  /* ---- ACT 1: DRIVE (0-22). Nearer plane = bigger move = speed. */
  tl.to(q("#hero-sky"), { yPercent: 3, scale: 1.1, duration: 22 }, 0)
    .to(q("#hero-mountains"), { yPercent: 7, scale: 1.14, duration: 22 }, 0)
    .to(q("#hero-mid"), { yPercent: 16, scale: 1.28, duration: 22 }, 0)
    .to(q("#hero-car"), { yPercent: 4, scale: 1.1, duration: 22 }, 0)
    .to(q("#hero-fg"), { yPercent: 34, scale: isMobile ? 1.34 : 1.55, duration: 22 }, 0)
    .to(q("#headline"), { yPercent: -46, autoAlpha: 0, duration: 7 }, 1)
    .to(q("#cue"), { autoAlpha: 0, duration: 3 }, 1)
    // world keeps drifting (slower) while the sign plays so it never freezes
    .to(q("#hero-sky"), { yPercent: 5, scale: 1.12, duration: 18 }, 22)
    .to(q("#hero-mountains"), { yPercent: 10, scale: 1.17, duration: 18 }, 22)
    .to(q("#hero-mid"), { yPercent: 20, scale: 1.32, duration: 18 }, 22);

  /* ---- ACT 2: SETTLE (15-24). Dim + graduated depth-of-field pull. */
  tl.to(q("#dim"), { opacity: 1, duration: 9, ease: "power1.in" }, 15)
    .to(q("#hero-mountains"), { filter: "blur(1.5px)", duration: 9 }, 16)
    .to(q("#hero-mid"), { filter: "blur(3.5px)", duration: 8.5 }, 16)
    .to(q("#hero-fg"), { filter: "blur(6px)", duration: 8 }, 16)
    .to(q("#hero-car"), { filter: "blur(2px)", autoAlpha: 0.35, duration: 8 }, 17);

  /* ---- ACT 3: SIGN (22.5-34.5). Title card in, then lifts past camera. */
  tl.to(q("#titlecard"), { autoAlpha: 1, duration: 4, ease: "power2.out" }, 22.5)
    .to(q("#tc-logo"), { scale: 1, yPercent: 0, duration: 7.5, ease: "power3.out" }, 22.5)
    .to(q("#tc-tagline"), { autoAlpha: 1, y: 0, duration: 3.5, ease: "power2.out" }, 26.5)
    .to(q("#tc-tagline"), { autoAlpha: 0, y: -14, duration: 2.5 }, 30.5)
    .to(q("#tc-logo"), { scale: 1.18, yPercent: -32, duration: 4.5, ease: "power2.in" }, 30.5)
    .to(q("#titlecard"), { autoAlpha: 0, duration: 3.5 }, 31);

  /* ---- ACT 4: THE CASE (34.5-58.5). */
  tl.set(q("#scene-case"), { autoAlpha: 1 }, 33.5)
    // rise from below the fold, weighty, pitch settles
    .to(
      q("#case-group"),
      { yPercent: 0, rotationX: 0, duration: 7.5, ease: "power2.out" },
      34.5
    )
    // landing thunk
    .to(q("#case-group"), { y: 12, duration: 1.1, ease: "power1.in" }, 42)
    .to(q("#case-group"), { y: 0, duration: 1.6, ease: "back.out(3)" }, 43.1)
    .to(q("#case-title"), { autoAlpha: 1, y: 0, duration: 3, ease: "power2.out" }, 38.5)
    // lid swings open on its hinge, slight rise as it does
    .to(q("#case-lid"), { rotationX: 0, duration: 6, ease: "power2.inOut" }, 44)
    .to(q("#case-group"), { yPercent: -4, scale: 1.05, duration: 6, ease: "power1.inOut" }, 44)
    .to(q("#case-shade"), { opacity: 0, duration: 4 }, 45.5)
    .to(q("#case-sweep"), { opacity: 0.5, duration: 1.4 }, 46.2)
    .to(q("#case-sweep"), { opacity: 0, duration: 2 }, 47.8)
    // lid settle wobble
    .to(q("#case-lid"), { rotationX: -6, duration: 1.2, ease: "power1.out" }, 50)
    .to(q("#case-lid"), { rotationX: 0, duration: 1.6, ease: "back.out(2.5)" }, 51.2);

  // objects rise out of the foam, staggered, playful settle
  objects.forEach((el, i) => {
    tl.to(
      el,
      {
        yPercent: 0,
        scale: 1,
        autoAlpha: 1,
        rotation: objEndRot[i % 4],
        duration: 4.2,
        ease: "back.out(1.7)",
      },
      49.5 + i * 1.15
    );
  });
  tl.to(q(".lug-tag"), { opacity: 1, duration: 2, stagger: 0.5 }, 53.5)
    .to(q("#case-hint"), { autoAlpha: 1, y: 0, duration: 2.5 }, 55.5);
  // dwell 55.5-58.5: nothing scrubbed; hover playground (snap point at 56.5)

  /* ---- ACT 4.5: WARP (58.5-71). Push into the case; melt to the lounge. */
  tl.to(q("#case-hint"), { autoAlpha: 0, duration: 1.5 }, 58.5)
    .to(q("#case-title"), { autoAlpha: 0, y: -24, duration: 2 }, 58.5)
    .to(q(".lug-tag"), { opacity: 0, duration: 1.5 }, 58.5)
    // objects fly past the camera
    .to(
      q(".case-obj"),
      {
        yPercent: -60,
        scale: 1.35,
        autoAlpha: 0,
        duration: 4,
        stagger: 0.4,
        ease: "power2.in",
      },
      59
    )
    // dolly into the open case interior
    .to(q("#case-group"), { scale: 3.2, yPercent: 14, duration: 6.5, ease: "power2.in" }, 58.8)
    .to(q("#blackout"), { opacity: 0.92, duration: 4 }, 59.5)
    .set(q("#scene-hero"), { autoAlpha: 0 }, 63)
    .to(q("#scene-case"), { autoAlpha: 0, duration: 2.5 }, 64.5)
    // WebGL melt rides on top (falls back to the DOM crossfade beneath)
    .to(q("#warp-wrap"), { autoAlpha: 1, duration: 2 }, 61.5)
    .to(warpState, { p: 1, duration: 9 }, 61.5)
    .to(warpState, { boost: 1, duration: 4 }, 61.5)
    .to(warpState, { boost: 0, duration: 4 }, 67)
    .to(q("#warp-wrap"), { autoAlpha: 0, duration: 2.2 }, 70.3)
    .to(q("#blackout"), { opacity: 0, duration: 4 }, 67.5);

  /* ---- ACT 5: LOUNGE ARRIVES (66.5-76). */
  tl.to(q("#scene-lounge"), { autoAlpha: 1, duration: 3.5 }, 66.8)
    .to(q("#ll-back"), { scale: 1.06, duration: 8, ease: "power2.out" }, 69.5)
    .to(q("#ll-booths"), { scale: 1.1, duration: 8, ease: "power2.out" }, 69.5)
    .to(q("#ll-fg"), { scale: 1.16, duration: 8, ease: "power2.out" }, 69.5)
    .to(q("#lounge-title"), { autoAlpha: 1, y: 0, duration: 4, ease: "power2.out" }, 72)
    .to(q("#lounge-title"), { autoAlpha: 0, y: -30, duration: 3 }, 82);

  /* dolly along the bar while works play */
  const panMul = isMobile ? 0.5 : 1;
  tl.to(q("#ll-back"), { xPercent: -6 * panMul, duration: 20 }, 76)
    .to(q("#ll-booths"), { xPercent: -10 * panMul, duration: 20 }, 76)
    .to(q("#ll-fg"), { xPercent: -16 * panMul, duration: 20 }, 76);

  /* ---- WORKS (76.2-96.6). Each beat: prop in, card swap, dwell, out. */
  WORKS.forEach((w, i) => {
    const S = WORK_BEAT.start(i);
    const L = WORK_BEAT.len;
    const prop = q(`.work-prop[data-w="${w.slug}"]`);
    const card = q(`.work-card[data-w="${w.slug}"]`);
    const cardEl = card[0] as HTMLElement | undefined;
    const paths = cardEl ? cardEl.querySelectorAll<SVGPathElement>(".pp") : [];

    // prop pan rides its plane during the dolly
    const planePan = w.reveal === "cocktail" ? -16 : w.reveal === "booth" ? -10 : -6;
    tl.to(prop, { x: `${planePan * panMul * 0.9}vw`, duration: 20 }, 76);

    // IN
    if (w.reveal === "frame") {
      tl.to(prop, { yPercent: 0, rotation: 1.5, duration: L * 0.3, ease: "power2.out" }, S)
        .to(prop, { rotation: -0.8, duration: L * 0.12, ease: "sine.inOut" }, S + L * 0.3)
        .to(prop, { rotation: 0.5, duration: L * 0.12, ease: "sine.inOut" }, S + L * 0.42);
    } else if (w.reveal === "cocktail") {
      tl.to(prop, { x: "0vw", rotation: -2, duration: L * 0.32, ease: "power3.out" }, S)
        .to(prop, { rotation: 1.2, duration: L * 0.1, ease: "sine.inOut" }, S + L * 0.32);
    } else {
      tl.to(
        prop,
        { yPercent: 0, rotationX: 0, autoAlpha: 1, duration: L * 0.3, ease: "back.out(1.4)" },
        S
      );
    }

    // CARD swap in while prop recedes
    tl.to(
      card,
      { autoAlpha: 1, y: 0, scale: 1, duration: L * 0.24, ease: "power3.out" },
      S + L * 0.3
    );
    if (paths.length) {
      tl.to(
        paths,
        { strokeDashoffset: 0, duration: L * 0.3, stagger: L * 0.02, ease: "power1.inOut" },
        S + L * 0.32
      );
    }
    tl.to(prop, { autoAlpha: 0.24, scale: 0.96, duration: L * 0.2 }, S + L * 0.34);

    // dwell ~S+L*0.52 to S+L*0.72 (snap at S+L*0.62)

    // OUT
    tl.to(card, { autoAlpha: 0, y: -36, duration: L * 0.22, ease: "power2.in" }, S + L * 0.74);
    if (w.reveal === "frame") {
      tl.to(prop, { yPercent: -160, autoAlpha: 0, duration: L * 0.24, ease: "power2.in" }, S + L * 0.72);
    } else if (w.reveal === "cocktail") {
      tl.to(prop, { x: "-70vw", rotation: -8, autoAlpha: 0, duration: L * 0.24, ease: "power2.in" }, S + L * 0.72);
    } else {
      tl.to(prop, { yPercent: 50, rotationX: 55, autoAlpha: 0, duration: L * 0.22, ease: "power2.in" }, S + L * 0.72);
    }
  });

  /* ---- OUTRO (95.8-100). Last call. */
  tl.to(q("#lounge-dim"), { opacity: 0.78, duration: 3 }, 95.8)
    .to(
      q(".lc-letter"),
      { autoAlpha: 1, duration: 0.5, stagger: { each: 0.28, from: "random" } },
      96.4
    )
    .to(q("#napkin"), { autoAlpha: 1, y: 0, rotation: -1.5, duration: 3, ease: "power3.out" }, 97.4)
    .to(q("#outro-meta"), { autoAlpha: 1, y: 0, duration: 2 }, 98.6);

  // total duration = 100 units exactly
  tl.set({}, {}, 100);

  if (pose != null) {
    tl.progress(pose);
    onUpdate(pose, actAt(pose * 100));
  }

  return {
    timeline: tl,
    scrollTrigger: tl.scrollTrigger as ScrollTrigger | undefined,
    kill() {
      tl.scrollTrigger?.kill();
      tl.kill();
    },
  };
}
