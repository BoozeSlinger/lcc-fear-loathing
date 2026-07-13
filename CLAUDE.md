# CLAUDE.md — Last Call Collective scroll world

Next.js 15 (App Router, TS) + GSAP ScrollTrigger + Lenis + three.js. See
[README.md](README.md) for the timeline/act map and content-adding guide.

Read [MEMORY.md](MEMORY.md) at the start of a session for current project
state and decision history, and update it after any non-trivial decision or
handoff — this file (`CLAUDE.md`) stays lean and rarely changes; `MEMORY.md`
is where running state lives.

## Architecture constraint

ONE master GSAP timeline (`lib/world-timeline.ts` → `buildWorldTimeline`)
pins the whole stage via Lenis in `World.tsx`. Never add a component-owned
`ScrollTrigger.create({pin, scrub})` inside the pinned stage — it fights the
master timeline's Lenis-native magnet snap. New scroll-driven scenes wire
into the master timeline (proxy-object tween + `onUpdate`), not standalone.

## Commands

- `pnpm build` while `next dev` is running breaks the dev server (webpack
  moduleId error) — stop dev, build, restart; never run concurrently.
- `pnpm exec tsc --noEmit` — fast typecheck without a full build.
- GSAP plugins: `gsap.registerPlugin(ScrollTrigger, Flip, useGSAP)` at
  module scope (see `World.tsx`); use `@gsap/react`'s `useGSAP` hook for
  SSR-safe effects, not raw `useEffect`.

## QA hooks

- `?pose=<0-1>` — freezes the world at any scroll progress, no
  scroll/preloader. Use to inspect/tune a beat instead of scrolling to it.
- `window.__lcc.pose(p)` — same, live in dev console.
- `?static=1` — flat story fallback (also auto-served to
  `prefers-reduced-motion`).

## Browser-pane QA gotchas (Claude Code preview tools)

- Screenshot tool cannot composite `position: fixed` content once
  `ScrollTrigger` pins it — screenshots of pinned scenes come back
  blank/wrong even when the canvas/DOM is correct. Verify pinned content via
  direct JS (`canvas.getContext('2d').getImageData(...)`,
  `getBoundingClientRect()`), not screenshots.
- The pane reports `clientWidth`/`innerWidth`/etc. as 0 when the tab is
  backgrounded or just reloaded. Click into the tab and/or dispatch a real
  `resize` event before trusting any layout-dependent read (the app itself
  guards this in `Experience.tsx`).
- `computer{action:"scroll"}` can time out (30s) on this heavy pinned page
  without the scroll actually failing — check `window.scrollY` after a
  timeout instead of assuming nothing happened.

## Assets

- New static sequences/images must live under `public/` to be served — a
  folder dropped at the project root won't resolve.
- `.vercelignore` excludes `build_assets/`/`parallax_hero/` (4K source art
  masters) from deploy uploads — without it, deploys balloon from ~39s to
  ~7min. Keep in sync if new large source-art directories are added.
