import type { ReactNode } from "react";

// What stands on each planet once you land. Everything is measured in the planet's own 100 by 100
// box, so it is too small to notice from far away and grows into view on the way in.

// Puts a shape on the surface: degrees from the top, and how deep below the surface.
const at = (angle: number, depth = 0) => `rotate(${angle} 50 50) translate(50 ${depth})`;

// Loose enough to look scattered, but the same on the server and in the browser.
const scatter = Array.from({ length: 26 }, (_, i) => ({
  angle: ((i * 7.3) % 40) - 20,
  depth: 1.1 + ((i * 3.7) % 11),
  turn: (i * 47) % 360,
  dark: i % 3 !== 0,
}));

const leaf = "M0 0C-1.5-.1-2.1-1.1-2-2.1-.9-2.1 0-1.4 0 0Z";
const heart =
  "M0 0C-1.1-.8-1.6-1.5-1.3-2.2-.9-2.9-.2-2.7 0-2.1 .2-2.7 .9-2.9 1.3-2.2 1.6-1.5 1.1-.8 0 0Z";

const equalizer = Array.from({ length: 58 }, (_, i) => {
  const angle = -20.5 + i * 0.72;
  // The right side stays low because the screenshot stands there.
  const limit = angle > -3 && angle < 18 ? 0.55 : 2;
  return { angle, height: 0.25 + limit * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45)) };
});

const sprouts = [
  [-19, 1],
  [-17.4, 1.6],
  [-15.2, 0.8],
  [-12.6, 1.35],
  [-10.9, 0.7],
  [-8, 1.1],
  [-5.4, 0.6],
  [-3, 0.8],
  [1, 0.4],
  [5.5, 0.5],
  [10, 0.4],
  [14.5, 0.5],
  [18.5, 1.2],
];

const cups = [
  [-16.5, 1.15],
  [-9.5, 0.8],
  [18.6, 0.9],
];

const heartTrees = [
  [-18.6, 0.8],
  [-15.6, 1.2],
  [-12.4, 0.65],
  [-8.6, 0.95],
  [-4.6, 0.55],
  [2.5, 0.35],
  [8, 0.4],
  [13, 0.35],
  [18.4, 0.9],
];

export const grounds: Record<string, { skyline: ReactNode; ground: ReactNode }> = {
  // An equalizer for a city
  melodytix: {
    skyline: equalizer.map(({ angle, height }, i) => (
      <rect
        key={angle}
        x="-.2"
        y={-height}
        width=".4"
        height={height + 0.6}
        rx=".2"
        fill={i % 4 === 1 ? "#bd2c2c" : i % 4 === 3 ? "#ff8d7f" : "#ee4b42"}
        transform={at(angle)}
      />
    )),
    ground: scatter.map(({ angle, depth, dark }) => (
      <path
        key={angle}
        d="M-1.1 0q.37-.6.73 0t.73 0 .73 0"
        fill="none"
        stroke={dark ? "#bd2c2c" : "#ff8d7f"}
        strokeWidth=".26"
        strokeLinecap="round"
        transform={at(angle, depth)}
      />
    )),
  },
  // Seedlings
  nutrimind: {
    skyline: sprouts.map(([angle, size]) => (
      <g key={angle} transform={`${at(angle, 0.1)} scale(${size})`}>
        <path d="M0 0V-1.4" stroke="#a5d696" strokeWidth=".16" strokeLinecap="round" />
        <path d={leaf} fill="#a5d696" transform="translate(0 -1.1) scale(.62)" />
        <path d={leaf} fill="#7dba84" transform="translate(0 -.8) scale(-.62 .62)" />
      </g>
    )),
    ground: scatter.map(({ angle, depth, turn, dark }) => (
      <path
        key={angle}
        d={leaf}
        fill={dark ? "#33694a" : "#a5d696"}
        transform={`${at(angle, depth)} rotate(${turn}) scale(.5)`}
      />
    )),
  },
  // Cups left out to steam
  "kopi-malas": {
    skyline: cups.map(([angle, size]) => (
      <g key={angle} transform={`${at(angle, 0.05)} scale(${size})`}>
        <path
          d="M.8-1.25q.75-.1.65.4t-.8.35M-.35-1.9q-.3-.35 0-.7t0-.7M.3-1.9q-.3-.35 0-.7t0-.7"
          fill="none"
          stroke="#f3dcc0"
          strokeWidth=".15"
          strokeLinecap="round"
        />
        <path d="M-1-1.5H1L.8-.35Q.72 0 .35 0H-.35Q-.72 0-.8-.35Z" fill="#f3dcc0" />
      </g>
    )),
    ground: scatter.map(({ angle, depth, turn, dark }) => (
      <g key={angle} transform={`${at(angle, depth)} rotate(${turn})`}>
        <ellipse rx=".62" ry=".42" fill={dark ? "#6f3823" : "#f3dcc0"} />
        <path
          d="M-.5 0q.25-.18.5 0t.5 0"
          fill="none"
          stroke="#9a5536"
          strokeWidth=".12"
          strokeLinecap="round"
        />
      </g>
    )),
  },
  // Hearts on stems
  vallerieon: {
    skyline: heartTrees.map(([angle, size], i) => (
      <g key={angle} transform={`${at(angle, 0.1)} scale(${size})`}>
        <path d="M0 0V-1.6" stroke="#ffd3e1" strokeWidth=".16" strokeLinecap="round" />
        <path
          d={heart}
          fill={i % 2 ? "#ffd3e1" : "#ffb3cc"}
          transform="translate(0 -1.15) scale(.72)"
        />
      </g>
    )),
    ground: scatter.map(({ angle, depth, dark }, i) => (
      <circle
        key={angle}
        r={0.28 + (i % 4) * 0.14}
        fill={dark ? "#dc5585" : "#ffb3cc"}
        transform={at(angle, depth)}
      />
    )),
  },
};
