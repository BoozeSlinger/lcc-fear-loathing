import { COPY } from "@/content/site";

/**
 * Acts 1-3: the desert drive, the settle, the sign.
 * Pure markup; every move lives in lib/world-timeline.ts.
 */
export default function HeroScene() {
  return (
    <div id="scene-hero" className="scene z-0">
      <div id="hero-zoom" className="absolute inset-0">
        <div className="plane" id="hero-sky" data-depth="6">
          <img src="/scenes/hero/sky.webp" alt="" fetchPriority="high" />
        </div>
        <div className="plane" id="hero-mountains" data-depth="12">
          <img src="/scenes/hero/mountains.webp" alt="" fetchPriority="high" />
        </div>
        <div className="plane" id="hero-mid" data-depth="20">
          <img src="/scenes/hero/mid.webp" alt="" fetchPriority="high" />
        </div>
        <div className="plane" id="hero-car" data-depth="14">
          <div id="car-inner" className="absolute inset-0">
            <img
              src="/scenes/hero/car.webp"
              alt="A red convertible tearing down a desert highway"
              fetchPriority="high"
            />
          </div>
        </div>
        <div className="plane" id="hero-fg" data-depth="30">
          <img src="/scenes/hero/foreground.webp" alt="" fetchPriority="high" />
        </div>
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
