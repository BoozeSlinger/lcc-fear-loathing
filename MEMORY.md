# MEMORY.md — running project memory

Self-maintained log for this repo. Unlike `CLAUDE.md` (curated, rarely
changes), this file tracks *current state* and a *dated decision history* —
update it whenever you make a non-trivial decision, finish or hand off a unit
of work, or hit a gotcha worth remembering. Keep entries terse; link to files
and commits instead of duplicating their content. Trim "Current State" to
what's true now — it's a snapshot, not an append log; the Decision Log below
it is where history lives.

## Current State

- Live site is stable at https://lcc-fear-loathing.vercel.app.
- Hero drive act (ACT 1) is **mid-refactor, uncommitted**. `git status` shows
  4 modified files (`app/globals.css`, `components/World.tsx`,
  `components/scenes/HeroScene.tsx`, `lib/world-timeline.ts`) and 2 untracked
  additions (`public/scenes/hero/fear-hero.mp4`, `components/HeroFrameSequence.tsx`
  + `public/hero-unzipped/*.jpg`). See `handoff.md` for full detail before
  touching the hero act.
- Open decision: replace the current video-scrub with the canvas
  frame-sequence component, which requires stripping its standalone
  `ScrollTrigger` pin and driving frame index from the master timeline
  instead (see `CLAUDE.md` architecture constraint).

## Decision Log

| Date | Decision | Why |
|---|---|---|
| 2026-07-12 | Hero ACT 1 rebuilt from 5 parallax planes to a scroll-scrubbed `<video>` — uncommitted | plane-only differential zoom read as nearly static; real footage reads as "driving" immediately |
| 2026-07-12 | Built `components/HeroFrameSequence.tsx` (canvas + 151 preloaded JPGs) to replace the video-scrub — built, verified in isolation, not wired in | `video.currentTime` seeking is janky under tight scroll-scrub; canvas + preloaded frames is the standard fix |
| 2026-07-12 | Established hard rule: no component-owned `ScrollTrigger.create({pin,scrub})` inside the pinned stage | site runs one master timeline pinned via Lenis in `World.tsx`; a second pin fights the Lenis magnet snap — codified in `CLAUDE.md` |
| 2026-07-12 | Added `CLAUDE.md` + this `MEMORY.md` to the repo | prior context (video pivot, pane QA gotchas) only lived in chat/vault; codifying it in-repo makes it available to any agent, with or without vault access |

## Gotchas discovered here (see `CLAUDE.md` for the durable subset)

- This pane's screenshot tool can't capture `position: fixed` content once
  `ScrollTrigger` pins it — verify pinned scenes via `getImageData`/
  `getBoundingClientRect()`, not screenshots.
- Pane reports 0×0 layout on a backgrounded/freshly-reloaded tab — focus the
  tab and/or dispatch a real `resize` event first.
- `pnpm build` concurrent with `next dev` on the same `.next` breaks the dev
  server — stop dev first.

---
*Full session history and business/client context: `~/Desktop/LCC-Brain/Projects/lcc-scroll-world-site.md`*
