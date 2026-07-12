"use client";

import { useEffect, useState } from "react";
import World from "@/components/World";
import Preloader from "@/components/chrome/Preloader";
import StoryFallback from "@/components/StoryFallback";

type Mode = "boot" | "world" | "story-prm" | "story-query";

/**
 * Chooses the ride: the full scroll world, or the flat story version for
 * prefers-reduced-motion and ?static=1 (QA mode, house convention).
 */
export default function Experience() {
  const [mode, setMode] = useState<Mode>("boot");
  const [loaded, setLoaded] = useState(false);
  const [posed, setPosed] = useState(false);

  useEffect(() => {
    const decide = () => {
      // never boot the pinned world against a zero-size viewport
      // (backgrounded/prerendered tabs report 0x0; ScrollTrigger would
      // measure a zero-height pin and every distance collapses)
      if (window.innerWidth === 0 || window.innerHeight === 0) return false;
      const params = new URLSearchParams(window.location.search);
      const wantsStatic = params.has("static");
      const prm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setPosed(params.has("pose")); // QA pose mode skips the preloader
      setMode(wantsStatic ? "story-query" : prm ? "story-prm" : "world");
      return true;
    };
    if (decide()) return;
    const onResize = () => {
      if (decide()) window.removeEventListener("resize", onResize);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (mode === "boot") {
    return <div className="fixed inset-0 bg-ink" aria-hidden="true" />;
  }

  if (mode !== "world") {
    return <StoryFallback showRideLink={mode === "story-query"} />;
  }

  return (
    <>
      <World />
      {!loaded && !posed && <Preloader onDone={() => setLoaded(true)} />}
    </>
  );
}
