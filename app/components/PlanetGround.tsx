import type { CSSProperties, ReactNode } from "react";

// What you see on each planet once you land, from far to near. Everything is measured in the
// planet's own 100 by 100 box, so it only comes into view on the way in. ProjectJourney turns the
// nearer layers faster and counts your steps in `--walk`, which is what makes things sway.
type Ground = {
  frame: string; // The billboard's frame and posts.
  ridge: ReactNode;
  skyline: ReactNode;
  ground: ReactNode;
  front: ReactNode;
};

// Puts a shape on the surface: degrees from the top, and how deep below the surface.
const at = (angle: number, depth = 0) => `rotate(${angle} 50 50) translate(50 ${depth})`;

const sway = (index: number, degrees = 5): CSSProperties => ({
  transform: `rotate(calc(sin(var(--walk, 0) * 1rad + ${index * 1.3}rad) * ${degrees}deg))`,
});

// Loose enough to look scattered, but the same on the server and in the browser.
const scatter = Array.from({ length: 30 }, (_, i) => ({
  angle: ((i * 0.7549) % 1) * 54 - 27,
  depth: 1.1 + ((i * 0.5698) % 1) * 8.5,
  turn: (i * 47) % 360,
  dark: i % 3 !== 0,
}));

const near = [-26, -17.5, -9, -0.5, 8, 16.5, 25].map((angle, i) => ({
  angle,
  depth: 4.3 + (i % 3) * 0.7,
  size: 1 + ((i * 2) % 3) * 0.18,
  turn: ((i * 53) % 40) - 20,
}));

const hills = [
  [-26, 5.5, 1.6],
  [-18.5, 4, 1.1],
  [-11, 5, 1.5],
  [-3, 4.4, 0.9],
  [5, 5.2, 1.2],
  [13.5, 4.6, 1.4],
  [21, 5, 1.1],
  [28, 5, 1.6],
];
const hillRidge = (color: string) =>
  hills.map(([angle, width, height]) => (
    <ellipse key={angle} cy=".5" rx={width} ry={height + 0.5} fill={color} transform={at(angle)} />
  ));

const leaf = "M0 0C-1.5-.1-2.1-1.1-2-2.1-.9-2.1 0-1.4 0 0Z";
const heart =
  "M0 0C-1.1-.8-1.6-1.5-1.3-2.2-.9-2.9-.2-2.7 0-2.1 .2-2.7 .9-2.9 1.3-2.2 1.6-1.5 1.1-.8 0 0Z";

const equalizer = Array.from({ length: 76 }, (_, i) => ({
  angle: -27 + i * 0.72,
  height: 0.5 + 1.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45)),
}));

const speakers = Array.from({ length: 24 }, (_, i) => ({
  angle: -27.6 + i * 2.4,
  height: 0.9 + ((i * 5) % 7) * 0.15,
}));

const sprouts = [
  [-26, 1.2],
  [-23.6, 0.8],
  [-21.4, 1.5],
  [-19, 1],
  [-17.4, 1.6],
  [-15.2, 0.8],
  [-12.6, 1.35],
  [-10.9, 0.7],
  [-8, 1.1],
  [-5.4, 0.6],
  [-2.6, 0.8],
  [1, 0.55],
  [5.5, 0.7],
  [9.6, 0.5],
  [13.6, 0.7],
  [18.5, 1.2],
  [21, 0.8],
  [23.4, 1.4],
  [26, 0.9],
];

const cups = [
  [-24, 0.85],
  [-16.5, 1.15],
  [-9.5, 0.8],
  [-1.5, 0.45],
  [10.5, 0.45],
  [18.6, 0.9],
  [25, 1.1],
];

const heartTrees = [
  [-26, 1],
  [-22.4, 0.7],
  [-18.6, 0.8],
  [-15.6, 1.2],
  [-12.4, 0.65],
  [-8.6, 0.95],
  [-4.6, 0.55],
  [2.5, 0.45],
  [8, 0.5],
  [13, 0.45],
  [18.4, 0.9],
  [21.6, 0.6],
  [25, 1.1],
];

export const grounds: Record<string, Ground> = {
  // An equalizer in front of a city of speakers, and records half in the ground
  melodytix: {
    frame: "#ff8d7f",
    ridge: speakers.map(({ angle, height }) => (
      <g key={angle} transform={at(angle)}>
        <rect x="-.8" y={-height} width="1.6" height={height + 0.6} rx=".22" fill="#7d1f22" />
        <circle cy={-height + 0.62} r=".36" fill="#54131a" />
      </g>
    )),
    skyline: equalizer.map(({ angle, height }, i) => (
      <g key={angle} transform={at(angle, 0.4)}>
        <rect
          x="-.2"
          y={-height - 0.4}
          width=".4"
          height={height + 0.4}
          rx=".2"
          fill={i % 4 === 1 ? "#bd2c2c" : i % 4 === 3 ? "#ff8d7f" : "#ee4b42"}
          style={{
            transform: `scaleY(calc(0.68 + 0.32 * sin(var(--walk, 0) * 2.4rad + ${(i * 2.1) % 6.28}rad)))`,
          }}
        />
      </g>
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
    front: near.map(({ angle, depth, size }) => (
      <g key={angle} transform={`${at(angle, depth)} scale(${size})`}>
        <circle r="1.7" fill="#54131a" />
        <circle r="1.25" fill="none" stroke="#7d1f22" strokeWidth=".12" />
        <circle r=".95" fill="none" stroke="#7d1f22" strokeWidth=".12" />
        <circle r=".58" fill="#ff8d7f" />
        <circle r=".13" fill="#54131a" />
      </g>
    )),
  },
  // Seedlings on rolling hills
  nutrimind: {
    frame: "#a5d696",
    ridge: hillRidge("#265239"),
    skyline: sprouts.map(([angle, size], i) => (
      <g key={angle} transform={`${at(angle, 0.1)} scale(${size})`}>
        <g style={sway(i)}>
          <path d="M0 .2V-1.4" stroke="#a5d696" strokeWidth=".16" strokeLinecap="round" />
          <path d={leaf} fill="#a5d696" transform="translate(0 -1.1) scale(.62)" />
          <path d={leaf} fill="#7dba84" transform="translate(0 -.8) scale(-.62 .62)" />
        </g>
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
    front: near.map(({ angle, depth, size }, i) => (
      <g key={angle} transform={`${at(angle, depth + 1.4)} scale(${size * 1.5})`}>
        <g style={sway(i, 3)}>
          <path d={leaf} fill="#265239" transform="rotate(38)" />
          <path d={leaf} fill="#2f6345" transform="scale(-1 1) rotate(38)" />
          <path d={leaf} fill="#1f4430" transform="translate(0 .1) rotate(-4) scale(.72)" />
          <path d={leaf} fill="#1f4430" transform="translate(0 .1) scale(-.72 .72) rotate(-4)" />
        </g>
      </g>
    )),
  },
  // Cups left out to steam, among beans the size of boulders
  "kopi-malas": {
    frame: "#f3dcc0",
    ridge: hillRidge("#5f301d"),
    skyline: cups.map(([angle, size], i) => (
      <g key={angle} transform={`${at(angle, 0.05)} scale(${size})`}>
        <path
          d="M-.35-1.9q-.3-.35 0-.7t0-.7M.3-1.9q-.3-.35 0-.7t0-.7"
          fill="none"
          stroke="#f3dcc0"
          strokeWidth=".15"
          strokeLinecap="round"
          style={{
            transform: `translateY(-1.8px) skewX(calc(sin(var(--walk, 0) * 1.6rad + ${i}rad) * 16deg)) translateY(1.8px)`,
          }}
        />
        <path
          d="M.8-1.25q.75-.1.65.4t-.8.35"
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
    front: near.map(({ angle, depth, size, turn }) => (
      <g key={angle} transform={`${at(angle, depth)} rotate(${turn}) scale(${size * 3.1})`}>
        <ellipse rx=".68" ry=".48" fill="#5f301d" />
        <path
          d="M-.62 0q.31-.2.62 0t.62 0"
          fill="none"
          stroke="#9a5536"
          strokeWidth=".1"
          strokeLinecap="round"
        />
      </g>
    )),
  },
  // Hearts on stems, and photos to come across
  vallerieon: {
    frame: "#ffd3e1",
    ridge: hillRidge("#a8406a"),
    skyline: heartTrees.map(([angle, size], i) => (
      <g key={angle} transform={`${at(angle, 0.1)} scale(${size})`}>
        <g style={sway(i)}>
          <path d="M0 .2V-1.6" stroke="#ffd3e1" strokeWidth=".16" strokeLinecap="round" />
          <path
            d={heart}
            fill={i % 2 ? "#ffd3e1" : "#ffb3cc"}
            transform="translate(0 -1.15) scale(.72)"
          />
        </g>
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
    front: near.map(({ angle, depth, size, turn }, i) => (
      <g key={angle} transform={`${at(angle, depth)} rotate(${turn}) scale(${size})`}>
        <rect x="-1.4" y="-1.6" width="2.8" height="3.3" rx=".12" fill="#fff5f8" />
        <rect
          x="-1.15"
          y="-1.35"
          width="2.3"
          height="2.2"
          fill={["#a8406a", "#dc5585", "#ffb3cc"][i % 3]}
        />
        <path
          d={heart}
          fill={i % 3 === 2 ? "#dc5585" : "#ffd3e1"}
          transform="translate(0 .42) scale(.5)"
        />
      </g>
    )),
  },
};
