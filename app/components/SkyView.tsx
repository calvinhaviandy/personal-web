"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { jember, lightOver, skyMap, type Light } from "@/app/lib/sky";
import { useSkyCanvas, type DrawSky } from "./useSkyCanvas";

// `label` and `lines` repeat right ascension and declination, each times ten.
type Constellation = { name: string; rank: number; label: number[]; lines: number[][] };

// Less known constellations keep their lines but go without a name.
const isNamed = ({ rank }: Constellation) => rank < 3;

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: jember.timeZone,
});

const views: Record<Light, (time: string) => string> = {
  night: (time) =>
    `It’s ${time} there. If there are no clouds, this is what you’d see lying on your back with your feet to the south.`,
  twilight: (time) =>
    `It’s ${time} there and not fully dark, so only the brightest of these are out. This is the view lying on your back with your feet to the south.`,
  day: (time) =>
    `It’s ${time} there, so the sun is hiding all of this. Without it, you’d see this lying on your back with your feet to the south.`,
};

function closestToOverhead(constellations: Constellation[], now: Date) {
  const place = skyMap(now, 1, 1);
  const height = ({ label }: Constellation) => place(label[0] / 10, label[1] / 10).up;
  return constellations.filter(isNamed).reduce((a, b) => (height(b) > height(a) ? b : a)).name;
}

const drawConstellations =
  (constellations: Constellation[]): DrawSky =>
  (context, place, { width, height }) => {
    for (const { lines } of constellations) {
      for (const line of lines) {
        const points: ReturnType<typeof place>[] = [];
        for (let i = 0; i < line.length; i += 2) {
          points.push(place(line[i] / 10, line[i + 1] / 10));
        }

        context.strokeStyle = "rgb(255 255 255 / 0.34)";
        context.beginPath();
        points.slice(1).forEach((to, index) => {
          const from = points[index];
          if (from.up < 0 || to.up < 0) return;
          // Lines stop just short of the stars they join.
          const length = Math.hypot(to.x - from.x, to.y - from.y);
          const gap = Math.min(5, length / 4) / length;
          const x = (to.x - from.x) * gap;
          const y = (to.y - from.y) * gap;
          context.moveTo(from.x + x, from.y + y);
          context.lineTo(to.x - x, to.y - y);
        });
        context.stroke();

        // Some lines end on stars too faint for the background, so each one gets a small dot.
        context.fillStyle = "rgb(255 255 255 / 0.7)";
        for (const { x, y, up } of points) {
          if (up < 0) continue;
          context.beginPath();
          context.arc(x, y, 0.8, 0, Math.PI * 2);
          context.fill();
        }
      }
    }

    context.font = `500 13px ${getComputedStyle(context.canvas).fontFamily}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.lineJoin = "round";
    context.lineWidth = 5;
    context.strokeStyle = "#000";
    context.fillStyle = "rgb(255 255 255 / 0.78)";
    // Names stay clear of the caption, which follows the canvas in the dialog.
    const caption = context.canvas.nextElementSibling;
    const bottom = caption ? caption.getBoundingClientRect().top + 24 : height;
    const taken: { x: number; y: number; half: number }[] = [];

    // The best known come first in the file, so they win when two names would collide.
    for (const { name, label } of constellations.filter(isNamed)) {
      const { x, y, up } = place(label[0] / 10, label[1] / 10);
      const half = context.measureText(name).width / 2 + 8;
      const fits = up > 0 && x > half && x < width - half && y > 20 && y < bottom;
      const free = taken.every(
        (other) => Math.abs(other.x - x) > other.half + half || Math.abs(other.y - y) > 24,
      );
      if (!fits || !free) continue;
      taken.push({ x, y, half });
      context.strokeText(name, x, y);
      context.fillText(name, x, y);
    }
  };

export default function SkyView() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [constellations, setConstellations] = useState<Constellation[] | null>(null);

  const draw = useMemo(
    () => constellations && drawConstellations(constellations),
    [constellations],
  );
  useSkyCanvas(canvasRef, open ? draw : null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(timer);
  }, [open]);

  const show = () => {
    setNow(new Date());
    setOpen(true);
    dialogRef.current?.showModal();
    // If this fails, the stars and the caption still show, just without the lines.
    import("@/app/data/sky/constellations.json")
      .then((file) => setConstellations(file.default))
      .catch(() => {});
  };

  return (
    <>
      <p className="sky-note">
        The stars on this page are the real sky over Jember, Indonesia.{" "}
        <button type="button" onClick={show}>
          See the sky
        </button>
      </p>
      <dialog
        ref={dialogRef}
        className="sky-view"
        aria-labelledby="sky-title"
        aria-describedby="sky-text"
        onClose={() => setOpen(false)}
      >
        <canvas
          ref={canvasRef}
          className="sky-canvas"
          data-ready={constellations ? "" : undefined}
          aria-hidden="true"
        />
        <div className="sky-caption">
          <div className="sky-caption-inner">
            <div>
              <h2 id="sky-title">The sky over Jember</h2>
              <p id="sky-text">
                {now && views[lightOver(now)](clock.format(now))}
                {now &&
                  constellations &&
                  ` ${closestToOverhead(constellations, now)} is closest to straight up.`}
              </p>
            </div>
            <button
              type="button"
              className="detail-action"
              onClick={() => dialogRef.current?.close()}
            >
              Back to the site
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
