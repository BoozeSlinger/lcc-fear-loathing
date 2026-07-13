"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FRAME_COUNT = 151;
const FRAME_WIDTH = 864;
const FRAME_HEIGHT = 496;
const framePath = (i: number) =>
  `/hero-unzipped/ezgif-frame-${String(i).padStart(3, "0")}.jpg`;

type Props = {
  /** px of scroll mapped across the full 150-frame sequence */
  scrollDistance?: number;
};

export default function HeroFrameSequence({ scrollDistance = 3000 }: Props) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const frameRef = useRef(0);
  const [loaded, setLoaded] = useState(false);

  // preload every frame before scroll scrubbing is enabled
  useEffect(() => {
    let cancelled = false;
    let loadedCount = 0;
    const images = Array.from({ length: FRAME_COUNT }, (_, i) => {
      const img = new Image();
      img.src = framePath(i + 1);
      img.onload = () => {
        loadedCount++;
        if (loadedCount === FRAME_COUNT && !cancelled) setLoaded(true);
      };
      return img;
    });
    framesRef.current = images;
    return () => {
      cancelled = true;
    };
  }, []);

  useGSAP(
    () => {
      if (!loaded) return;
      const canvas = canvasRef.current;
      const section = sectionRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !section || !ctx) return;

      const draw = (index: number) => {
        const img = framesRef.current[index];
        if (!img) return;
        const canvasRatio = canvas.width / canvas.height;
        const imgRatio = FRAME_WIDTH / FRAME_HEIGHT;
        let sx = 0,
          sy = 0,
          sw = FRAME_WIDTH,
          sh = FRAME_HEIGHT;
        if (imgRatio > canvasRatio) {
          sh = FRAME_HEIGHT;
          sw = sh * canvasRatio;
          sx = (FRAME_WIDTH - sw) / 2;
        } else {
          sw = FRAME_WIDTH;
          sh = sw / canvasRatio;
          sy = (FRAME_HEIGHT - sh) / 2;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      };

      const resize = () => {
        canvas.width = section.clientWidth;
        canvas.height = section.clientHeight;
        draw(frameRef.current);
      };
      resize();
      window.addEventListener("resize", resize);

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: `+=${scrollDistance}`,
        pin: true,
        scrub: true,
        onUpdate(self) {
          const index = Math.round(self.progress * (FRAME_COUNT - 1));
          if (index !== frameRef.current) {
            frameRef.current = index;
            draw(index);
          }
        },
      });

      return () => {
        window.removeEventListener("resize", resize);
        st.kill();
      };
    },
    { scope: sectionRef, dependencies: [loaded, scrollDistance] }
  );

  return (
    <div ref={sectionRef} className="relative h-screen w-full overflow-hidden bg-black">
      <canvas ref={canvasRef} className="block h-full w-full" />
      {!loaded && (
        <div className="absolute inset-0 grid place-items-center bg-black">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/25 border-t-white" />
        </div>
      )}
    </div>
  );
}
