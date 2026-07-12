# Build Brief — Last Call Collective: Suitcase Reveal → Lizard Lounge

**For:** Claude Code (model: Fable / `claude-fable-5`)
**From:** Ryan @ Last Call Collective (lastcall.marketing)
**Paste this whole file as your opening prompt. Read the referenced folder and skills before writing code.**

---

## 0. TL;DR of what to build

Continue an existing Fear-and-Loathing-in-Las-Vegas scroll site. The hero (desert
drive → dim → Last Call Collective sign title card) already exists as cut parallax
layers + a GSAP/Lenis scaffold in `./parallax_hero/`. Build the **next two beats**
as one continuous, scroll-driven experience — no hard "block" sections, no abrupt
cuts:

1. **Act 4 — The Suitcase Reveal.** After the logo title-card, the infamous F&L
   suitcase animates up from the bottom of the screen and opens. Instead of illicit
   substances, it's packed with four retro "contraband" objects — one per service.
2. **Act 5 — Continuous transition → The Lizard Lounge (Select Works).** A creative,
   seamless transition warps out of the suitcase into a neon bar hallucination — a
   play on the film's lizard-bar "bat country" scene — which houses the Select Works
   gallery.

Generate all new art with the **Higgsfield MCP**, cut it into depth planes with the
**parallax-layer-cutter** skill, and animate with **GSAP**. Match the existing hero's
retro-comic illustration style exactly.

---

## 1. Read these first (do not skip)

- `./parallax_hero/README.md` — layer order, scroll-speed table, 3-act timeline, the
  Next.js integration sketch. **Reuse these conventions.**
- `./parallax_hero/index.html` — the working reference scaffold (Lenis + GSAP
  ScrollTrigger, pinned hero, scrubbed timeline). Your new acts extend this timeline.
- `./parallax_hero/layers/` (web WEBP) and `./parallax_hero/layers_4k/` (PNG masters)
  — the existing hero planes: `sky, mountains, mid, foreground, car, logo`.
- `./parallax_hero/exploded_layers.jpg` — shows the depth-separation approach.

## 2. Skills & tools to use

Consult these skills (they're installed) and lean on them:

- **`parallax-layer-cutter`** — THE core skill for this project. Use it for every new
  scene: generate an improved master, generate a clean plate with the subject removed,
  diff-cut the subject, slice feathered depth bands, export WEBP, wire the GSAP
  scaffold. Its `scripts/cut_layers.py` and `scripts/logo_transparent.py` do the
  deterministic image work — call them, don't reinvent them.
- **`gsap`** — ScrollTrigger timelines, `scrub`, `pin`, and especially **GSAP Flip**
  and timeline crossfades for the continuous Act 4→5 transition. Also for the suitcase
  lid hinge, object physics, and hover states.
- **`3d-web-experience`** — OPTIONAL. Consider it only if the suitcase or objects read
  better as light WebGL/Three.js (e.g., a subtly 3D-tilting lid or floating objects
  with parallax on pointer-move). Default to 2.5D layered PNGs + GSAP for performance
  unless 3D clearly earns its weight.
- **`nextjs-best-practices`** — App Router structure, Server/Client component split
  (all animation is client-side; keep it in `'use client'` islands), asset handling in
  `public/`.
- **Higgsfield MCP** (`generate_image`, `remove_background`, `outpaint_image`,
  `generate_3d`) — all new art generation. Follow `parallax-layer-cutter/references/
  prompts.md` for the master + clean-plate prompt patterns. Note the API sometimes
  coerces `nano_banana_pro` → `nano_banana_2`; check the returned `model` and rerun if
  the tier matters. Higgsfield can't read chat attachments — pass `media_id`s.

## 3. Tech target

- **Next.js 15** (App Router), **TypeScript**, **Tailwind CSS v4**, **pnpm**.
- `pnpm add gsap lenis`. GSAP Flip + ScrollTrigger from the `gsap` package.
- Structure: one pinned, full-viewport `<ScrollExperience>` client component driving a
  single master GSAP timeline across all acts, so motion is continuous. Each act is a
  sub-timeline added at a labeled position. Put art in `public/scenes/<scene>/layers/`.
- Respect `prefers-reduced-motion`: render flat master stills + snap navigation as a
  fallback; guard the timeline.
- Perf budget: ship WEBP (~2560px), lazy-init later acts, keep 60fps; only animate
  `transform`/`opacity`/`filter`. Total added JS for animation should stay lean.

---

## 4. The continuous scroll narrative

One timeline, six beats, no visual "section" seams. Approximate scroll-progress
positions in brackets (tune to feel):

1. **[0.00–0.20] Desert drive** — existing hero Act 1 (car anchored, desert flies past).
2. **[0.20–0.30] Settle / focus pull** — existing Act 2 dim + blur.
3. **[0.28–0.38] Logo title card** — existing Act 3 (Last Call Collective sign scales in).
4. **[0.38–0.58] Suitcase Reveal** — NEW. Logo recedes/lifts as the suitcase rises from
   the bottom and opens; the four service objects emerge and settle.
5. **[0.55–0.70] Warp transition** — NEW. Continuous morph out of the suitcase interior
   into the Lizard Lounge (see §7). Never a hard cut.
6. **[0.70–1.00] Lizard Lounge — Select Works** — NEW. Neon bar hallucination that
   holds the works gallery; gentle ambient parallax + interactive works.

---

## 5. Act 4 — The Suitcase Reveal (spec)

**Feel:** the camera has arrived; the sign fades up and back; a battered vintage
suitcase/satchel (F&L "the trunk of the car looked like a mobile police narcotics lab"
energy) slides up from below screen, thunks to center, and the lid swings open on its
hinge. Inside, foam-cutout compartments hold four objects. They rise/settle with a
slight overshoot, each with a hand-lettered luggage tag naming the service.

**Motion (GSAP):**
- Suitcase: `yPercent` from ~110 → 0 with a weighty `power3.out`, tiny landing bounce.
- Lid: rotate on a transform-origin at the hinge (top edge) from closed to ~110° open;
  add a soft inner-shadow reveal as it opens.
- Objects: staggered rise (`y`, `scale`, `opacity`) out of their compartments, small
  `rotation` wobble, settle with `elastic`/`back.out`. Subtle pointer-parallax on the
  open case (objects drift a few px vs. lid on `mousemove`).
- Tie all of the above to the scrubbed scroll timeline so it plays with scroll, then
  allow hover/click interactivity once fully open.

**Interaction:** hovering an object lifts + highlights it and reveals a one-line
descriptor; clicking routes to `/services/<slug>` (or opens a detail overlay — your
call, keep it snappy). Keyboard-navigable and labeled.

**The four objects = service cards.** Keep the F&L "stash" gag but make them clearly
legit. Suggested object concepts (Fable, refine in Higgsfield, stay on the hero's
retro-comic style; each must read distinct in silhouette):

| Service          | Slug              | Object concept (F&L riff)                                   |
|------------------|-------------------|-------------------------------------------------------------|
| Custom Websites  | `custom-websites` | A rolled architectural **blueprint** tied with twine, or a labeled prescription bottle whose "pills" are tiny browser windows. |
| AI Tools         | `ai-tools`        | A glowing **vial/serum** or a chrome capsule with a little circuit/robot glyph — "experimental compound." |
| Illustration     | `illustration`    | A bundle of **paint tubes + a fan of blotter-art squares** (each square a mini illustration). |
| SEO / GEO        | `seo-geo`         | A brass **magnifying glass over a folded map**, or a compass — "finding your bar on the map." |

Deliver each object as a transparent PNG (Higgsfield `generate_image` on a plain
backdrop → `remove_background` OR the corner flood-fill in
`parallax-layer-cutter/scripts/logo_transparent.py` if the backdrop is flat). Provide a
subtle drop shadow layer so they sit in the foam.

**Suitcase asset:** generate the open suitcase as its own scene and cut it into at least
`case_base` (bottom + foam compartments) and `case_lid` (so the lid can hinge
independently). Interior foam should have four empty compartments sized to the objects.

## 6. Act 4 asset generation plan (Higgsfield + parallax-layer-cutter)

1. **Suitcase, open, empty** — `generate_image`, hero art style, straight-on/slightly-high
   angle, battered leather, red interior foam with four cut compartments, plain dark
   vignette background. 4K.
2. **Cut lid from base** — since the lid is one contiguous top region, cut with
   `cut_layers.py` using a custom high split, or generate the lid separately for a clean
   hinge; export `case_base.webp` + `case_lid.webp` (transparent).
3. **Four objects** — generate each on a plain backdrop, matching style + lighting;
   `remove_background`/flood-fill to transparent; add shadow.
4. Keep everything on a shared canvas ratio so stacking is trivial (per the skill's
   conventions).

## 7. Act 5 — Continuous transition → The Lizard Lounge (Select Works)

**No block section.** The jump from suitcase to gallery must feel like one hallucinated
push-in. Pick whichever sells "continuous" best and is performant:

- **Push-in + crossfade (default):** camera dollies "into" the open suitcase; the case
  interior scales up and blurs out while the Lizard Lounge scales in from center behind
  it (layered crossfade on the master timeline). The neon lounge resolves as the case
  dissolves.
- **GSAP Flip morph:** Flip a shared element (e.g., a green neon glow, a martini, or the
  olive from the logo) from the suitcase scene into the lounge scene so the eye tracks
  one object across the cut.
- **Liquid/warp (optional, if `3d-web-experience`):** a short WebGL displacement/warp
  shader between the two stills for a woozy "bat country" melt. Keep it <1s of scroll.

**The Lizard Lounge = Select Works.** A play on the film's hotel-bar hallucination where
patrons morph into lizards. Generate a neon-soaked bar interior in the hero's style:
anthropomorphic lizards lounging in booths, a long bar, warm/green neon, retro Vegas
carpet, smoky depth. Cut it into parallax planes (back bar wall / neon signage / booths
+ lizards / foreground bar top & glassware) with `parallax-layer-cutter` for gentle
ambient scroll parallax and pointer drift.

**Works presentation (continuous, in-world):** display Select Works AS objects in the
lounge — framed pieces on the back wall, a row of coasters/matchbooks on the bar, drinks
on tables, a flickering marquee. Each is an interactive hotspot: hover to light it up +
title, click to open a case-study overlay (image/video, role, outcome). Provide a
`works[]` data array so items are easy to add/edit. Include a subtle "keep scrolling /
drag to explore the bar" affordance. End the section with a clear path onward (contact /
next).

## 8. Asset manifest (what to generate & where it lands)

```
public/scenes/
  hero/            (already exists → copy from ./parallax_hero/layers)
  suitcase/layers/ case_base.webp, case_lid.webp, foam_shadow.webp
  suitcase/objects/ custom-websites.webp, ai-tools.webp, illustration.webp, seo-geo.webp (+ *_shadow)
  lounge/layers/   backwall.webp, neon.webp, booths_lizards.webp, foreground_bar.webp
  lounge/works/    <one image per Select Work>
```
Keep 4K PNG masters in a sibling `_masters/` per scene for future re-cuts. Every plane in
a scene shares one canvas size; stack absolutely at 0,0 and animate transforms only.

## 9. Motion & quality principles (carry over from the hero)

- Lenis smooth scroll wired into the GSAP ticker; ScrollTrigger `scrub`, one pinned
  stage, `anticipatePin:1`.
- ~1.06 base scale on every plane so small offsets never expose canvas edges.
- Nearer plane → larger `yPercent` + scale (see README table).
- Feathered band overlaps hide seams; tall objects that straddle bands get their own
  masked plane if they read wrong in motion.
- `prefers-reduced-motion` fallback; lazy-init Acts 4–5; 60fps target.

## 10. Deliverables & acceptance

1. A running Next.js 15 app with one continuous scroll experience: Desert → Sign →
   Suitcase (opens, 4 labeled interactive objects) → seamless warp → Lizard Lounge
   Select Works gallery. No hard section seams.
2. All new art generated in Higgsfield, cut with `parallax-layer-cutter`, in the hero's
   style; asset manifest as in §8.
3. Interactive, accessible service objects (→ `/services/<slug>`) and works hotspots (→
   case-study overlay), driven by editable data arrays.
4. Smooth 60fps, reduced-motion fallback, mobile-tuned (shorter scroll distances, lower
   foreground scale).
5. Short `README` documenting the timeline labels, per-act scroll ranges, and how to add
   a service object or a work.

## 11. Suggested build order

1. Scaffold Next.js 15 app; port the existing hero (Acts 1–3) into a `<ScrollExperience>`
   client component with Lenis + a labeled master timeline. Verify it matches
   `./parallax_hero/index.html`.
2. Generate + cut the suitcase and four objects; build Act 4 animation + interactions.
3. Generate + cut the Lizard Lounge; build the Select Works gallery + data array.
4. Build the continuous Act 4→5 transition; tune all scroll ranges as one flow.
5. Accessibility, reduced-motion, mobile, perf pass. Ship.

**Style anchor for every generation:** match `./parallax_hero/` — bold-outline retro
comic illustration, saturated golden-hour/neon palette, clean vector-like shading, strong
depth separation. When in doubt, pull the hero art style into the Higgsfield prompt
verbatim.
