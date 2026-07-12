"use client";

import { useEffect, useState } from "react";
import { ambient } from "@/lib/ambient-audio";

export default function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!on) return;
    const onProgress = (e: Event) =>
      ambient.setMix((e as CustomEvent<{ p: number }>).detail.p);
    window.addEventListener("lcc:progress", onProgress);
    return () => window.removeEventListener("lcc:progress", onProgress);
  }, [on]);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Turn ambient sound off" : "Turn ambient sound on"}
      className="group flex h-8 w-8 items-end justify-center gap-[3px] rounded-full border border-cream/20 pb-[9px] transition-colors hover:border-cream/50"
      onClick={async () => setOn(await ambient.toggle())}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-[2.5px] origin-bottom rounded-full transition-all"
          style={{
            height: on ? [10, 6, 12][i] : [8, 12, 6][i],
            background: on ? "var(--color-neon)" : "var(--color-cream-dim)",
            opacity: on ? 1 : 0.7,
            animation: on ? `sound-bar 0.9s ease-in-out ${i * 0.18}s infinite alternate` : "none",
          }}
        />
      ))}
    </button>
  );
}
