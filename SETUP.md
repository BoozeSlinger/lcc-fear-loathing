# Setup — read me first (Claude Code / Fable)

You are building the Last Call Collective scrollytelling site in this folder.

## Do this
1. **Read `build_assets/BUILD_PROMPT_lastcall_site.md`** — that is the full build brief.
   Follow it. Also read `build_assets/ASSETS_MANIFEST.md` for asset paths, slugs, z-order.
2. Scaffold **Next.js 15** (App Router, TypeScript, Tailwind v4, pnpm) into this folder:
   `pnpm create next-app@latest . --ts --tailwind --app --use-pnpm`
   Keep `build_assets/`, `parallax_hero/`, and the `.md` files where they are.
3. `pnpm add gsap lenis`.
4. Copy the web art into `public/scenes/`:
   - `build_assets/hero/layers/*`      → `public/scenes/hero/`
   - `build_assets/suitcase/web/*`     → `public/scenes/suitcase/`
   - `build_assets/objects/web/*`      → `public/scenes/objects/`
   - `build_assets/lounge/layers/*`    → `public/scenes/lounge/`
   Keep the 4K PNG masters in `build_assets/` as source (do not bundle them).
5. Use the working reference at `parallax_hero/index.html` to port Hero Acts 1–3, then
   build Acts 4–5 per the brief.

## Skills to use
`parallax-layer-cutter` (cut any new art), `gsap`, `3d-web-experience` (optional WebGL),
`nextjs-best-practices`, `ui-design`/`design` (polish). Higgsfield MCP for new art.

## Style anchor
Match `build_assets/hero/` — bold-outline retro comic illustration, saturated
golden-hour/neon palette, clean cel shading, strong depth separation.
