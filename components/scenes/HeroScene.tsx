import { COPY } from "@/content/site";

/**
 * Acts 1-3: the desert drive (Three.js parallax layers), the settle, the
 * sign. Pure markup; every move lives in lib/world-timeline.ts. The WebGL
 * canvas is owned and rendered by World (lib/hero-parallax.ts); the master
 * timeline drives its progress (no component-owned ScrollTrigger —
 * one-timeline rule).
 */
export default function HeroScene() {
  return (
    <div id="scene-hero" className="scene z-0">
      <div id="hero-zoom" className="absolute inset-0">
        {/* 5-layer desert parallax, rendered via WebGL */}
        <canvas id="hero-canvas" className="hero-canvas" aria-hidden="true" />
      </div>

      {/* act 2 focus pull */}
      <div
        id="dim"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 60%, rgba(5,7,12,0) 30%, rgba(5,7,12,0.9) 100%)",
        }}
        aria-hidden="true"
      />

      {/* act 1 headline in the sky headroom */}
      <div id="headline" data-depth="6" className="absolute inset-x-0 top-[11%] text-center">
        <h1 className="sr-only">
          Last Call Collective. Websites, art, and strange machines for
          independent bars.
        </h1>
        <p className="kicker text-cream/90">
          <span className="hl-line inline-block">{COPY.kicker}</span>
        </p>
        <p
          className="hand mt-5 text-amber"
          style={{ fontSize: "clamp(14px, 1.6vw, 21px)" }}
        >
          <span className="hl-line inline-block">{COPY.sub}</span>
        </p>
      </div>

      {/* act 3 title card */}
      <div
        id="titlecard"
        className="absolute inset-0 z-[5] grid place-items-center"
        aria-hidden="true"
      >
        <div className="relative text-center" data-depth="9">
          {/* soft neon buzz behind the sign */}
          <span
            className="tc-buzz pointer-events-none absolute left-1/2 top-[42%] -z-10 h-[70%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            aria-hidden="true"
          />
          <img
            id="tc-logo"
            src="/scenes/hero/logo.webp"
            alt=""
            className="mx-auto w-[min(64vw,680px)]"
            style={{ filter: "drop-shadow(0 30px 60px rgba(0,0,0,.65))" }}
          />
          <p
            id="tc-tagline"
            className="mx-auto mt-2 max-w-[34ch] text-balance text-cream-dim"
            style={{ fontSize: "clamp(13px, 1.25vw, 17px)", letterSpacing: "0.06em" }}
          >
            {COPY.signTagline}
          </p>
        </div>
      </div>

      {/* scroll cue */}
      <div
        id="cue"
        className="absolute bottom-[8%] left-1/2 -translate-x-1/2 text-center uppercase"
        style={{ fontSize: "11px", letterSpacing: "0.35em", textIndent: "0.35em" }}
        aria-hidden="true"
      >
        {COPY.cue}
        <span
          className="mx-auto mt-3 block h-9 w-px"
          style={{ background: "linear-gradient(#f4e9d0, transparent)" }}
        />
      </div>
    </div>
  );
}
