# Handoff — LCC Fear & Loathing scroll world: hero drive act

Project: `~/Desktop/web-dev/projects/fear-loathing` (Last Call Collective scrollytelling site).
Live: https://lcc-fear-loathing.vercel.app · Repo: github.com/BoozeSlinger/lcc-fear-loathing (public, `main`).

## Goal of next session

Decide and implement how Act 1 ("drive") renders: finish wiring the new canvas
frame-sequence hero into the site (or explicitly keep it standalone), since
the user's last message ended on that open choice and the session was
interrupted before they answered.

## State of play

The hero drive act has been through two unfinished pivots, neither committed:

1. **Uncommitted on disk (from a prior session):** the original parallax-plane
   drive act (5 depth planes, GSAP scale/yPercent tweens) was ripped out and
   replaced with a scroll-scrubbed `<video>` (`public/scenes/hero/fear-hero.mp4`,
   untracked, 3.7MB). `lib/world-timeline.ts` ACT 1 (~lines 99-230) now tweens
   a proxy object's `t` value onto `heroVideo.currentTime`. `components/World.tsx`
   lost its `carIdle` tween (no more `#car-inner` element). `components/scenes/HeroScene.tsx`
   is now a single `<video id="hero-video">` instead of 5 `.plane` divs.
   Diff not staged/committed — `git status` shows all four files modified,
   `fear-hero.mp4` untracked.

2. **Built this session:** `components/HeroFrameSequence.tsx` — a standalone,
   reusable canvas frame-sequence scrubber (the classic fix for video
   `currentTime`-seek jank under scroll-scrub). Preloads all frames before
   enabling scrub (spinner gate), GSAP `ScrollTrigger` pin+scrub mapping
   progress → frame index, cover-fit responsive resize, `scrollDistance` prop.
   151 JPG frames (not 150 as originally described — verify actual count if
   frames change) now live at `public/hero-unzipped/ezgif-frame-001.jpg`
   through `-151.jpg` (moved there this session from a folder the user placed
   at the project root; `.DS_Store` was cleaned up in the move).

   Verified working (pin, scrub, preload-gate, resize, per-frame draw) via
   direct canvas `getImageData` pixel sampling and DOM/ScrollTrigger
   introspection — **not** via screenshots. This pane's screenshot compositor
   cannot capture `position: fixed` canvas content once `ScrollTrigger` pins
   it; screenshots came back solid black even though the canvas demonstrably
   had correct, varied pixel data. Don't trust a black screenshot alone on
   this project — sample pixels or read DOM state instead. `tsc --noEmit`
   passes clean.

   `HeroFrameSequence.tsx` is currently **not wired into any page** — it was
   tested via a temporary `app/hero-preview/page.tsx` route, which was
   deleted after verification. Nothing currently imports it.

## Open decisions

1. **Standalone vs. integrate.** `HeroFrameSequence` owns its own
   `ScrollTrigger.create({pin, scrub})`. The site's real architecture is ONE
   master GSAP timeline (`lib/world-timeline.ts` → `buildWorldTimeline`) that
   pins the whole `#scene-hero`→`#scene-lounge` stage via Lenis in
   `World.tsx` — a second independent pin/scrub inside that would fight it.
   Dropping this component in as a true replacement for the video act means:
   - Remove the component's own `ScrollTrigger.create` pin/scrub entirely.
   - Reuse its preload-gate logic, but drive the frame index from the master
     timeline the same way `heroVideo.currentTime` is driven now (proxy
     object + `onUpdate` in the ACT 1 block, ~`lib/world-timeline.ts:201-218`).
   - Swap `HeroScene.tsx`'s `<video id="hero-video">` for a `<canvas id="hero-canvas">`
     (or similar), and preload the 151 frames from `World.tsx`/`HeroScene.tsx`
     mount rather than from within the standalone component.
   This is a real refactor, not a drop-in — confirm with the user before
   starting it, since it touches the master timeline that also drives Acts 2-3.
2. If the video-scrub approach is kept instead, `HeroFrameSequence.tsx` and
   `public/hero-unzipped/` are dead weight — decide whether to delete or park them.
3. Whichever way this lands, `README.md` (timeline/act-range docs) and
   `~/Desktop/LCC-Brain/Projects/lcc-scroll-world-site.md` (vault project note,
   Decisions Log) both need updating — neither has been touched this session
   despite the two hero-act pivots.

## Skills to use

No project-specific skill (e.g. a `gsap` skill) was confirmed available in
this session's skill list — the user typed `/gsap` in one message but it was
never actually invoked/loaded. Check current available skills at the start of
the next session; if a GSAP or LCC-specific skill exists now, use it for the
timeline refactor.

## Known environment gotchas (this project, this pane)

- `pnpm build` while `next dev` is running breaks the dev server (webpack
  moduleId error) — stop dev, build, restart.
- A `next-server` (PID 26578 as of this session, v15.5.20) is already
  listening on port 3000 outside this session's own preview management —
  `preview_start({name:"dev"})` fails with "port in use"; work around by
  pointing the browser directly at `http://localhost:3000`.
- This pane reports `clientWidth`/`clientHeight`/`innerWidth`/`innerHeight` as
  0 when the tab is backgrounded or just reloaded — click into the tab and/or
  dispatch a real `resize` event before trusting layout-dependent JS.
- `computer{action:"scroll"}` can time out (30s) on this heavy pinned-scroll
  page without actually failing — the scroll still lands; don't assume a
  timeout means nothing happened, check `window.scrollY` after.
- Screenshot compositor drops `position: fixed` canvas content (see above) —
  verify pinned/canvas scenes via direct pixel/DOM reads, not screenshots.

## Artifacts (do not duplicate here — read directly)

- `lib/world-timeline.ts` — master timeline, uncommitted ACT 1 changes ~lines 99-230
- `components/scenes/HeroScene.tsx` — uncommitted, now a single video element
- `components/World.tsx` — uncommitted, `carIdle` tween removed
- `components/HeroFrameSequence.tsx` — new this session, untracked, not yet wired in
- `public/hero-unzipped/` — 151 frames, untracked, new this session
- `public/scenes/hero/fear-hero.mp4` — untracked, from prior session
- `README.md` — documents timeline labels/act ranges, stale re: current hero state
- `~/Desktop/LCC-Brain/Projects/lcc-scroll-world-site.md` — vault project note, stale re: hero pivots
- `git status` / `git diff` in the repo — authoritative on exact uncommitted changes, nothing summarized here should be trusted over reading it fresh
