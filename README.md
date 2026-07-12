# Last Call Collective — the scroll world

One continuous, pinned scroll journey: a Fear-and-Loathing road trip that drives
from a desert highway into a neon lizard bar. Next.js 15 (App Router, TS,
Tailwind v4) + GSAP ScrollTrigger + Lenis, with a code-split three.js melt
shader for the suitcase-to-lounge warp.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # production build (static)
```

## The one timeline

Everything lives on a single scrubbed master timeline in
[`lib/world-timeline.ts`](lib/world-timeline.ts). 100 units = the full scroll
(1150% of a viewport on desktop, 820% under 820px). Every beat is positioned in
those units, so retiming an act is a one-number change.

| Act | Units | What happens |
|---|---|---|
| DRIVE | 0 – 22 | desert parallax, headline out by ~8 |
| SETTLE | 15 – 24 | radial dim, graduated depth-of-field blur |
| SIGN | 22.5 – 34.5 | Vegas sign scales in, tagline, lifts past camera |
| CASE | 34.5 – 58.5 | case rises (34.5–42), thunk (42–44.5), lid opens (44–50.5), objects rise (49.5–55.5), hover dwell (55.5–58.5, snap 56.5) |
| WARP | 58.5 – 71 | push-in (58.5–65), WebGL melt (61.5–70.5), DOM crossfade fallback beneath |
| LOUNGE | 66.5 – 76 | lounge resolves, planes settle, Select Works title |
| WORKS | 76.2 – 96.6 | 4 beats, `WORK_BEAT` in the same file (start 76.2, step 5.3, len 5.8, snap at 62% of each beat) |
| OUTRO | 95.8 – 100 | lounge dims, LAST CALL neon, napkin contact |

Act ranges for nav/labels: `ACT_RANGES` + `NAV_TARGETS` (same file).

### QA / art direction hooks

- `?pose=0.47` — freeze the world at any progress, no scrolling, no preloader.
  Tuning a beat means loading it directly.
- `?static=1` — the flat story fallback (also served automatically to
  `prefers-reduced-motion`).
- In dev, `window.__lcc.pose(p)` jumps the frozen world live.

## Adding content

**A service** ([`content/services.ts`](content/services.ts)): drop a transparent
WEBP in `public/scenes/objects/`, add the entry, add a foam-slot position in
`OBJECT_SLOTS` ([`components/scenes/SuitcaseScene.tsx`](components/scenes/SuitcaseScene.tsx)).

**A work** ([`content/works.ts`](content/works.ts)): add the entry (pick a
`reveal` variant: `frame` | `cocktail` | `booth`), optionally add a poster motif
case in [`components/WorkPoster.tsx`](components/WorkPoster.tsx) and a prop
position in `PROP_POS` ([`components/scenes/LoungeScene.tsx`](components/scenes/LoungeScene.tsx)).
The timeline picks up new works automatically (beats shift right; check total
scroll still ends at 100 units if you add more than four).

## Architecture

- `components/Experience.tsx` — picks world vs story fallback (reduced motion,
  `?static=1`, zero-size viewports wait for layout).
- `components/World.tsx` — Lenis, pointer parallax, act-gated idle loops,
  Lenis-native magnet snapping (ScrollTrigger snap fights Lenis), velocity card
  skew, events (`lcc:progress`, `lcc:act`, `lcc:goto`, `lcc:lock/unlock`,
  `lcc:reveal`).
- `lib/world-timeline.ts` — the master timeline; all scrubbed motion.
- `lib/warp-engine.ts` — three.js melt shader (domain-warped fbm displacement,
  chromatic aberration, fever tint), lazy-loaded past 42% progress, renders only
  while the melt is in range. `lib/warp-state.ts` bridges timeline → shader.
- `components/scenes/*` — markup + event-driven interactivity per act.
- `components/chrome/*` — preloader (fuel gauge gated on Act 1 decode), custom
  cursor (accent-aware), nav, road progress, ambient audio toggle
  (`lib/ambient-audio.ts`, WebAudio synth, no files, off by default).
- `components/overlay/ServiceOverlay.tsx` — FLIP morph from the foam into a
  focus-trapped dialog.

Assets: web WEBP in `public/scenes/`; 4K PNG masters stay in `build_assets/`
(gitignored, source only).

## House rules honored

No em/en dashes in copy, typographic apostrophes, `?static=1` QA mode,
reduced-motion collapses to finished content (never a half-built animation),
keyboard path end to end (arrows between case objects, Enter opens, Esc
closes, focus visible), 60fps budget: transform/opacity/filter only, idle
loops pause outside their act, WebGL code-split and DPR-capped.
