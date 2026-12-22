"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useSkyCanvas, type DrawSky } from "./useSkyCanvas";

gsap.registerPlugin(useGSAP);

// On this scale smaller numbers are brighter. The star list stops here.
const FAINTEST = 4.3;

// `stars` repeats right ascension, declination, and magnitude, each times ten.
const drawStars =
  (stars: number[]): DrawSky =>
  (context, place) => {
    context.fillStyle = "#fff";
    for (let i = 0; i < stars.length; i += 3) {
      const { x, y, up } = place(stars[i] / 10, stars[i + 1] / 10);
      if (up < 0) continue;
      const brightness = FAINTEST - stars[i + 2] / 10;
      context.globalAlpha = Math.min(0.4 + brightness * 0.2, 1);
      context.beginPath();
      context.arc(x, y, 0.6 + brightness * 0.32, 0, Math.PI * 2);
      context.fill();
    }
  };

export default function SpaceBackdrop() {
  const backdropRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const firstShootingStarRef = useRef<HTMLSpanElement>(null);
  const secondShootingStarRef = useRef<HTMLSpanElement>(null);

  const [stars, setStars] = useState<number[] | null>(null);
  const draw = useMemo(() => stars && drawStars(stars), [stars]);
  useSkyCanvas(canvasRef, draw);

  useEffect(() => {
    // Without the list the background stays plain black, which is fine.
    import("@/app/data/sky/stars.json").then((file) => setStars(file.default)).catch(() => {});
  }, []);

  useGSAP(
    () => {
      const firstShootingStar = firstShootingStarRef.current;
      const secondShootingStar = secondShootingStarRef.current;

      if (!firstShootingStar || !secondShootingStar) return;

      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const createShootingStar = (star: HTMLSpanElement, period: number, initialTime: number) => {
          const timeline = gsap.timeline({ repeat: -1, repeatRefresh: true });

          timeline
            .set(star, { x: 0, y: 0, rotation: 14, opacity: 0 }, 0)
            .fromTo(
              star,
              { x: 0, y: 0 },
              {
                x: () => window.innerWidth + 360,
                y: 180,
                duration: period * 0.13,
                ease: "none",
                immediateRender: false,
              },
              period * 0.69,
            )
            .fromTo(
              star,
              { opacity: 0 },
              {
                opacity: 0.9,
                duration: period * 0.03,
                ease: "none",
                immediateRender: false,
              },
              period * 0.69,
            )
            .fromTo(
              star,
              { opacity: 0.9 },
              {
                opacity: 0,
                duration: period * 0.1,
                ease: "none",
                immediateRender: false,
              },
              period * 0.72,
            )
            .set(star, { opacity: 0 }, period)
            .totalTime(initialTime);

          return timeline;
        };

        const shootingTimelines = [
          createShootingStar(firstShootingStar, 16, 10),
          createShootingStar(secondShootingStar, 21, 1),
        ];

        const syncVisibility = () => {
          shootingTimelines.forEach((timeline) => timeline.paused(document.hidden));
        };
        const refreshViewport = () => {
          shootingTimelines.forEach((timeline) => {
            const time = timeline.totalTime();
            timeline.invalidate().totalTime(time);
          });
        };

        syncVisibility();
        document.addEventListener("visibilitychange", syncVisibility);
        window.addEventListener("resize", refreshViewport);

        return () => {
          document.removeEventListener("visibilitychange", syncVisibility);
          window.removeEventListener("resize", refreshViewport);
        };
      });

      return () => media.revert();
    },
    { scope: backdropRef },
  );

  return (
    <div className="space-backdrop" aria-hidden="true" ref={backdropRef}>
      <canvas className="sky-canvas" data-ready={stars ? "" : undefined} ref={canvasRef} />
      <span className="shooting-star shooting-star-one" ref={firstShootingStarRef} />
      <span className="shooting-star shooting-star-two" ref={secondShootingStarRef} />
    </div>
  );
}
