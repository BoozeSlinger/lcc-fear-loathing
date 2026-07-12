# Kickoff prompt — paste into Claude Code (Fable) from this folder

You're building the **Last Call Collective** agency site in this folder — an
**Awwwards / FWA-caliber, fully immersive scrollytelling world**: a Fear & Loathing
road trip that scrolls from a desert highway into a neon lizard bar. No blocky stacked
sections — one continuous, cinematic, depth-rich journey.

**This is your showcase. Show off everything you can do.** Treat this as a portfolio
piece that demonstrates the ceiling of what you're capable of — ambitious motion, real
depth, craft in every transition. Don't play it safe or ship the minimal version.

## Read first (in order)
1. `SETUP.md` — scaffold + asset-copy steps
2. `build_assets/BUILD_PROMPT_lastcall_site.md` — the full build brief; follow it
3. `build_assets/ASSETS_MANIFEST.md` — asset paths, slugs, z-order
4. `parallax_hero/index.html` — working GSAP + Lenis reference for Hero Acts 1–3

## Work autonomously, end to end
Build the entire site yourself without stopping for approval. Make the creative and
technical calls, keep a running task list, and push straight through to a finished,
polished, deployable site. Only stop if you hit a genuine blocker you can't resolve.

## Go big technically — showcase your range
- **3D / WebGL:** use Three.js / React Three Fiber and shaders where they elevate the
  experience — pointer-driven layer depth, a displacement/warp shader for the
  suitcase→lounge transition, floating/parallaxed objects, subtle volumetric light/smoke,
  a WebGL post-processing pass (grain, chromatic aberration, bloom) that fits the pulpy
  Vegas mood. Keep it performant (60fps), but don't shy away from real 3D.
- **Advanced motion:** GSAP timelines + ScrollTrigger scrub/pin + **Flip** for
  continuous scene morphs, physics-y springs, magnetic cursor, staggered reveals,
  scroll-velocity-reactive effects, text kinetics. Lenis smooth-scroll spine.
- **Motion inspiration** (match this tier of craft, don't copy): Awwwards Sites of the
  Day, FWA, and studios like Active Theory, Resn, Basement Studio, Unseen Studio,
  Locomotive, Cuberto, ochi. Immersive, scroll-driven, world-building, tactile.
- **Assets:** you have the full art set in `build_assets/`. Use the **Higgsfield MCP**
  freely to generate ANY new art you need or want (extra props, per-project Select Works
  stills, textures, an outro asset) — match the hero style, then cut depth planes with
  the `parallax-layer-cutter` skill. Don't feel limited to the assets provided.
- Skills: `parallax-layer-cutter`, `gsap`, `3d-web-experience`, `nextjs-best-practices`,
  and `ui-design`/`design` for the polish passes.

## Stack
Next.js 15 (App Router, TS, Tailwind v4, pnpm) scaffolded into this folder. `pnpm add
gsap lenis three @react-three/fiber @react-three/drei`. Copy web WEBP into
`public/scenes/...` per the manifest; keep 4K masters as source. Honor
`prefers-reduced-motion`, keyboard a11y, and mobile.

## Definition of done — then TWO refinement passes (this is the goal)
After the site is functionally complete, **do two full iteration passes with a
fine-tooth comb.** In each pass:
1. Audit the whole experience critically as a top-tier design/motion director would —
   visual hierarchy, spacing, typography, color, timing/easing, transition seams,
   interaction feel, continuity between acts, responsiveness, accessibility, performance.
2. Write down every flaw, rough edge, and missed opportunity you find.
3. Fix them, and **add depth/complexity/polish** that raises it toward award-winning —
   richer motion, better micro-interactions, more convincing depth, refined details.
4. Verify (screenshots / a11y / perf) and summarize what changed.
Pass 1 = flaws + foundational improvements. Pass 2 = elevation, delight, final finish.
Treat "make this genuinely award-worthy" as the objective, not just "make it work."

Start now: read the four files, lay out your task list and plan, then build.
