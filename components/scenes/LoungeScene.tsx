import type { CSSProperties } from "react";
import { WORKS, type Work } from "@/content/works";
import { COPY, SITE } from "@/content/site";
import WorkPoster from "@/components/WorkPoster";
import Magnetic from "@/components/chrome/Magnetic";

/**
 * Act 5: the Lizard Lounge. Ambient parallax planes, four Select Works that
 * scroll in and out as in-world moments, and the LAST CALL outro. All motion
 * lives in lib/world-timeline.ts.
 *
 * Add a work: content/works.ts (+ optional poster motif in WorkPoster.tsx).
 */
const PROP_POS: Record<string, CSSProperties> = {
  "velvet-hour": { left: "20%", bottom: "5%", width: "clamp(120px, 12vw, 185px)" },
  "last-call-tiki": { left: "56%", top: "11%", width: "clamp(150px, 15vw, 235px)" },
  "drunkmates": { left: "47%", top: "40%", width: "clamp(125px, 12.5vw, 190px)" },
  "strata": { left: "72%", top: "15%", width: "clamp(140px, 14vw, 215px)" },
};

export default function LoungeScene() {
  return (
    <div id="scene-lounge" className="scene z-30">
      {/* depth planes; 40% keeps the full neon sign in frame after cover-crop */}
      <div className="plane" id="ll-back" data-depth="9">
        <img src="/scenes/lounge/backwall.webp" alt="" loading="lazy" style={{ objectPosition: "40% 100%" }} />
      </div>
      <div className="plane" id="ll-booths" data-depth="18">
        <img
          src="/scenes/lounge/booths.webp"
          alt="Lizard patrons in suits lounging in red booths"
          loading="lazy"
          style={{ objectPosition: "40% 100%" }}
        />
      </div>
      <div className="plane" id="ll-fg" data-depth="28">
        <img src="/scenes/lounge/foreground.webp" alt="" loading="lazy" style={{ objectPosition: "40% 100%" }} />
        {/* glint on the martini glass; rides the plane's pan */}
        <span className="sparkle" style={{ left: "17.5%", top: "62%" }} aria-hidden="true" />
        <span className="sparkle" style={{ left: "9.5%", top: "48%", animationDelay: "2.1s" }} aria-hidden="true" />
      </div>

      {/* atmosphere */}
      <div className="smoke smoke-a left-[-12%] top-[26%]" aria-hidden="true" />
      <div className="smoke smoke-b right-[-16%] top-[42%]" aria-hidden="true" />
      <div
        id="sign-glow"
        className="pointer-events-none absolute left-[6%] top-0 h-[26%] w-[44%]"
        style={{
          background:
            "radial-gradient(60% 70% at 50% 45%, rgba(77,255,160,0.28), rgba(255,92,80,0.12) 60%, transparent 75%)",
          mixBlendMode: "screen",
          filter: "blur(10px)",
        }}
        aria-hidden="true"
      />

      {/* section title in the headroom right of the sign */}
      <div id="lounge-title" className="absolute right-[6%] top-[9%] text-right">
        <p className="hand text-[clamp(12px,1.1vw,16px)] text-neon">{COPY.loungeKicker}</p>
        <h2
          className="display title-ca mt-2 text-cream"
          style={{ fontSize: "clamp(34px, 5vw, 68px)" }}
        >
          {COPY.loungeTitle}
        </h2>
        <p className="mt-1 text-[clamp(11px,0.95vw,14px)] tracking-[0.22em] uppercase text-cream-dim">
          {COPY.loungeSub}
        </p>
      </div>

      {/* in-world props, one per work */}
      {WORKS.map((w) => (
        <div
          key={w.slug}
          className="work-prop-pan pointer-events-none absolute"
          style={{ ...PROP_POS[w.slug], perspective: "900px" }}
          aria-hidden="true"
        >
          <div className={`work-prop work-prop--${w.reveal}`} data-w={w.slug}>
            <Prop work={w} />
          </div>
        </div>
      ))}

      {/* centered hero cards */}
      <div id="work-cards" className="absolute inset-0 grid place-items-center">
        {WORKS.map((w, i) => (
          <article
            key={w.slug}
            className="work-card glass-panel pointer-events-auto relative grid w-[min(92vw,760px)] items-center gap-6 p-6 md:grid-cols-[220px_1fr] md:gap-9 md:p-9"
            data-w={w.slug}
            style={{ gridArea: "1 / 1" }}
            aria-label={`Selected work: ${w.title}`}
          >
            <WorkPoster slug={w.slug} accent={w.accent} index={i} depth={5} className="mx-auto w-[min(46vw,220px)] md:w-full" />
            <div>
              <p
                className="text-[11px] uppercase tracking-[0.3em]"
                style={{ color: w.accent }}
              >
                {w.role}
              </p>
              <h3
                className="display mt-2 text-cream"
                style={{ fontSize: "clamp(26px, 3.4vw, 46px)" }}
              >
                {w.title}
              </h3>
              <p className="mt-3 max-w-[44ch] text-[clamp(13px,1.05vw,16px)] leading-relaxed text-cream-dim">
                {w.outcome}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tags">
                {w.tags.map((t) => (
                  <li
                    key={t}
                    className="rounded-full border border-cream/15 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-cream/70"
                  >
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center gap-5">
                <Magnetic>
                  {w.href ? (
                    <a
                      className="btn-neon"
                      href={w.href}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="visit"
                    >
                      Visit live site <span aria-hidden="true">→</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="btn-neon"
                      data-cursor="talk"
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent("lcc:goto", { detail: { p: 1 } })
                        )
                      }
                    >
                      Ask about this one <span aria-hidden="true">→</span>
                    </button>
                  )}
                </Magnetic>
                <span className="text-[11px] tracking-[0.3em] text-cream-dim/70">
                  {String(i + 1).padStart(2, "0")} / {String(WORKS.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* outro dim + last call */}
      <div id="lounge-dim" className="pointer-events-none absolute inset-0 bg-ink/95" aria-hidden="true" />
      <div id="outro" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-[4vh] px-4">
        <h2 id="lastcall" className="display text-center leading-none" aria-label="Last Call">
          {"LAST CALL".split("").map((ch, i) => (
            <span
              key={i}
              className={`lc-letter neon inline-block ${i === 2 || i === 6 ? "flicker-idle" : ""}`}
              style={{
                fontSize: "clamp(56px, 11vw, 150px)",
                rotate: `${((i % 3) - 1) * 1.3}deg`,
              }}
              aria-hidden="true"
            >
              {ch === " " ? " " : ch}
            </span>
          ))}
        </h2>

        <div
          id="napkin"
          className="napkin pointer-events-auto w-[min(92vw,460px)] p-7 text-center md:p-9"
        >
          <p className="hand text-[15px] text-rust">the tab is on us</p>
          <p className="display mt-3 text-[clamp(20px,2.2vw,28px)] leading-tight text-[#2c2114]">
            {COPY.outroLine}
          </p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <Magnetic>
              <a
                className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-cream shadow-lg"
                href={`mailto:${SITE.email}?subject=${encodeURIComponent(SITE.mailtoSubject)}`}
                data-cursor="talk"
              >
                {COPY.outroCta} <span aria-hidden="true">→</span>
              </a>
            </Magnetic>
            <a
              className="text-[13px] text-[#5a4326] underline decoration-[#5a4326]/40 underline-offset-4 hover:decoration-[#5a4326]"
              href={`mailto:${SITE.email}`}
            >
              {SITE.email}
            </a>
          </div>
        </div>

        <div id="outro-meta" className="pointer-events-auto flex flex-col items-center gap-2 px-6 text-center text-[11px] uppercase tracking-[0.22em] text-cream-dim/80 md:flex-row md:gap-6">
          <a href={SITE.url} target="_blank" rel="noreferrer" className="hover:text-cream">
            lastcall.marketing
          </a>
          <span aria-hidden="true">✶</span>
          <span>{COPY.credit}</span>
          <span aria-hidden="true">✶</span>
          <button
            type="button"
            className="hover:text-cream"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("lcc:goto", { detail: { p: 0 } }))
            }
          >
            Back to the desert ↺
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- props */

function Prop({ work }: { work: Work }) {
  if (work.reveal === "frame") {
    return (
      <div
        className="rounded-sm p-2.5"
        style={{
          background: "linear-gradient(160deg, #2c2013, #17100a)",
          border: "2px solid #4a3623",
          boxShadow: `0 24px 50px rgba(0,0,0,0.6), 0 0 34px ${work.accent}40`,
        }}
      >
        <WorkPoster slug={work.slug} accent={work.accent} />
        <p
          className="mt-2 rounded-sm px-2 py-1 text-center text-[9px] uppercase tracking-[0.28em]"
          style={{ background: "#1a130d", color: "#c9a86a" }}
        >
          {work.title}
        </p>
      </div>
    );
  }

  if (work.reveal === "cocktail") {
    return (
      <div className="flex flex-col items-center">
        <p
          className="hand mb-2 rotate-[-4deg] rounded-sm px-3 py-1 text-[11px]"
          style={{ background: "#e9d9b6", color: "#3c2a17", boxShadow: "0 8px 18px rgba(0,0,0,.45)" }}
        >
          {work.title}
        </p>
        <svg
          viewBox="0 0 120 140"
          className="w-full"
          fill="none"
          stroke={work.accent}
          strokeWidth="3"
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 14px ${work.accent}66)` }}
        >
          <path d="M18 26 L102 26" />
          <path d="M18 26 Q26 66 60 70 Q94 66 102 26" />
          <path d="M60 70 L60 112" />
          <path d="M36 118 Q60 126 84 118" />
          <path d="M28 36 Q60 56 92 36" strokeWidth="2" />
          <circle cx="72" cy="22" r="6" />
        </svg>
        <div
          className="mt-1 h-3 w-[86%] rounded-[50%]"
          style={{ background: "#33241a", boxShadow: "0 6px 14px rgba(0,0,0,.5)" }}
        />
      </div>
    );
  }

  // booth: a table tent card
  return (
    <div
      className="rounded-md border border-cream/20 p-3"
      style={{
        background: "linear-gradient(170deg, #191d28, #0e1017)",
        boxShadow: `0 20px 44px rgba(0,0,0,0.6), 0 0 26px ${work.accent}33`,
      }}
    >
      <WorkPoster slug={work.slug} accent={work.accent} />
      <p className="mt-2 text-center text-[10px] uppercase tracking-[0.24em] text-cream/80">
        {work.title}
      </p>
    </div>
  );
}
