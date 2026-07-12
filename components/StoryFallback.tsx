import { SERVICES } from "@/content/services";
import { WORKS } from "@/content/works";
import { COPY, SITE } from "@/content/site";
import WorkPoster from "@/components/WorkPoster";

/**
 * The flat story: every beat of the world as honest, scrollable sections.
 * Serves prefers-reduced-motion, ?static=1 QA sweeps, and no-JS. No pinning,
 * no scrub, no WebGL; just the content and the art.
 */
export default function StoryFallback({ showRideLink = false }: { showRideLink?: boolean }) {
  return (
    <div className="bg-ink text-cream">
      {/* anchor nav */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-cream/10 bg-ink/90 px-[5vw] py-4 backdrop-blur-md">
        <a href="#top" className="display text-[15px] text-cream">
          LAST CALL <span className="text-gold">✶</span> COLLECTIVE
        </a>
        <nav className="flex gap-5 text-[11px] uppercase tracking-[0.22em]" aria-label="Sections">
          <a className="nav-link" href="#kit">The Kit</a>
          <a className="nav-link" href="#works">Works</a>
          <a className="nav-link" href="#contact">Last Call</a>
        </nav>
      </header>

      {/* hero still */}
      <section id="top" className="relative overflow-hidden" aria-label="The desert drive">
        <div className="relative h-[68svh] min-h-[420px]">
          {["sky", "mountains", "mid", "car", "foreground"].map((l) => (
            <img
              key={l}
              src={`/scenes/hero/${l}.webp`}
              alt={l === "car" ? "A red convertible tearing down a desert highway" : ""}
              className="absolute inset-0 h-full w-full object-cover object-bottom"
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-ink/10 via-transparent to-ink" />
          <div className="absolute inset-x-0 top-[10%] text-center">
            <p className="kicker text-cream/90">{COPY.kicker}</p>
            <p className="hand mt-4 text-[16px] text-amber">{COPY.sub}</p>
          </div>
        </div>
        <div className="mx-auto -mt-24 max-w-[640px] px-6 pb-20 text-center">
          <img src="/scenes/hero/logo.webp" alt="Last Call Collective" className="relative mx-auto w-[min(74vw,460px)]" />
          <h1 className="sr-only">Last Call Collective</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-cream-dim">{COPY.signTagline}</p>
          {showRideLink && (
            <a className="btn-ghost mt-8" href="/">
              Take the full ride instead <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </section>

      {/* the kit */}
      <section id="kit" className="mx-auto max-w-[1080px] px-6 py-24" aria-label="Services">
        <p className="kicker text-gold">{COPY.caseKicker}</p>
        <h2 className="display mt-3 text-[clamp(30px,5vw,52px)]">{COPY.caseTitle}</h2>
        <p className="hand mt-2 text-cream-dim">{COPY.caseSub}</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {SERVICES.map((s) => (
            <article key={s.slug} className="glass-panel p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="hand text-[13px]" style={{ color: s.accent }}>{s.tag}</p>
                  <h3 className="display mt-2 text-[26px]">{s.label}</h3>
                </div>
                <img src={s.object} alt="" className="w-[92px] shrink-0" loading="lazy" />
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-cream-dim">{s.tagline}</p>
              <ul className="mt-4 space-y-2">
                {s.points.map((pt) => (
                  <li key={pt} className="flex gap-2 text-[13.5px] text-cream/85">
                    <span style={{ color: s.accent }} aria-hidden="true">✶</span>
                    {pt}
                  </li>
                ))}
              </ul>
              <a
                className="btn-ghost mt-6"
                href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Last Call: ${s.label}`)}`}
              >
                Start this conversation <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* lounge works */}
      <section id="works" className="relative overflow-hidden py-24" aria-label="Selected works">
        <div className="absolute inset-0 opacity-40">
          {["backwall", "booths", "foreground"].map((l) => (
            <img key={l} src={`/scenes/lounge/${l}.webp`} alt="" className="absolute inset-0 h-full w-full object-cover object-bottom" loading="lazy" />
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/70 to-ink" />
        </div>
        <div className="relative mx-auto max-w-[1080px] px-6">
          <p className="hand text-neon">{COPY.loungeKicker}</p>
          <h2 className="display mt-3 text-[clamp(30px,5vw,52px)]">{COPY.loungeTitle}</h2>
          <p className="mt-2 text-[12px] uppercase tracking-[0.22em] text-cream-dim">{COPY.loungeSub}</p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {WORKS.map((w, i) => (
              <article key={w.slug} className="glass-panel grid grid-cols-[110px_1fr] items-center gap-5 p-6">
                <WorkPoster slug={w.slug} accent={w.accent} index={i} />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em]" style={{ color: w.accent }}>{w.role}</p>
                  <h3 className="display mt-1 text-[24px]">{w.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-cream-dim">{w.outcome}</p>
                  {w.href ? (
                    <a className="mt-4 inline-block text-[13px] text-neon underline decoration-neon/40 underline-offset-4" href={w.href} target="_blank" rel="noreferrer">
                      Visit live site →
                    </a>
                  ) : (
                    <a className="mt-4 inline-block text-[13px] text-neon underline decoration-neon/40 underline-offset-4" href="#contact">
                      Ask about this one →
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* contact */}
      <section id="contact" className="mx-auto max-w-[640px] px-6 py-24 text-center" aria-label="Contact">
        <h2 className="display neon text-[clamp(40px,9vw,90px)] leading-none">LAST CALL</h2>
        <div className="napkin mx-auto mt-10 p-8">
          <p className="hand text-[15px] text-rust">the tab is on us</p>
          <p className="display mt-3 text-[24px] leading-tight text-[#2c2114]">{COPY.outroLine}</p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <a
              className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-cream"
              href={`mailto:${SITE.email}?subject=${encodeURIComponent(SITE.mailtoSubject)}`}
            >
              {COPY.outroCta} <span aria-hidden="true">→</span>
            </a>
            <a className="text-[13px] text-[#5a4326] underline underline-offset-4" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
          </div>
        </div>
        <p className="mt-10 text-[11px] uppercase tracking-[0.22em] text-cream-dim/80">
          <a href={SITE.url} className="hover:text-cream" target="_blank" rel="noreferrer">lastcall.marketing</a>
          <span className="mx-3" aria-hidden="true">✶</span>
          {COPY.credit}
        </p>
      </section>
    </div>
  );
}
