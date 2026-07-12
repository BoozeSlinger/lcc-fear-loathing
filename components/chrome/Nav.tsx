"use client";

import { useEffect, useState } from "react";
import { NAV_TARGETS, type ActName } from "@/lib/world-timeline";
import Magnetic from "@/components/chrome/Magnetic";
import SoundToggle from "@/components/chrome/SoundToggle";

const ACT_TO_NAV: Record<ActName, (typeof NAV_TARGETS)[number]["id"]> = {
  drive: "drive",
  sign: "drive",
  case: "case",
  warp: "case",
  lounge: "lounge",
  works: "lounge",
  outro: "outro",
};

export default function Nav() {
  const [active, setActive] = useState<string>("drive");

  useEffect(() => {
    const onAct = (e: Event) =>
      setActive(ACT_TO_NAV[(e as CustomEvent<{ act: ActName }>).detail.act]);
    window.addEventListener("lcc:act", onAct);
    return () => window.removeEventListener("lcc:act", onAct);
  }, []);

  const goto = (p: number) =>
    window.dispatchEvent(new CustomEvent("lcc:goto", { detail: { p } }));

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[4vw] py-5">
      <Magnetic strength={0.25}>
        <button
          type="button"
          onClick={() => goto(0)}
          className="display pointer-events-auto whitespace-nowrap text-[13px] tracking-[0.08em] text-cream md:text-[15px]"
          aria-label="Last Call Collective. Back to the start."
        >
          LAST CALL <span className="text-gold" aria-hidden="true">✶</span>
          <span className="hidden sm:inline"> COLLECTIVE</span>
        </button>
      </Magnetic>

      <nav
        className="pointer-events-auto flex items-center gap-[clamp(10px,2vw,26px)]"
        aria-label="Journey"
      >
        {NAV_TARGETS.map((t) => (
          <Magnetic key={t.id} strength={0.25}>
            <button
              type="button"
              className="nav-link whitespace-nowrap"
              data-active={active === t.id}
              onClick={() => goto(t.p)}
            >
              <span className="hidden md:inline">{t.label}</span>
              <span className="md:hidden">
                {{ drive: "Drive", case: "Kit", lounge: "Lounge", outro: "Call" }[t.id]}
              </span>
            </button>
          </Magnetic>
        ))}
        <SoundToggle />
      </nav>
    </header>
  );
}
