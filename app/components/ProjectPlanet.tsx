import type { ReactNode } from "react";

// Flat shapes in each project's own colors, drawn to match the avatar.
export const surfaces: Record<string, { base: string; surface: ReactNode; ring?: string }> = {
  // Sound waves
  melodytix: {
    base: "#ee4b42",
    surface: (
      <g fill="none" strokeWidth="9" strokeLinecap="round">
        <path d="M-8 30q14-13 29 0t29 0 29 0 29 0" stroke="#ff8d7f" />
        <path d="M-8 54q14-13 29 0t29 0 29 0 29 0" stroke="#bd2c2c" />
        <path d="M-8 78q14-13 29 0t29 0 29 0 29 0" stroke="#ff8d7f" />
      </g>
    ),
  },
  // Leaves for continents
  nutrimind: {
    base: "#3f7f52",
    surface: (
      <g fill="#a5d696">
        <path d="M16 56C14 30 34 16 60 18 62 44 44 62 16 56Z" />
        <path d="M54 86C50 66 64 52 88 52 92 72 78 88 54 86Z" />
        <path
          d="M22 52 48 28M60 82 80 60"
          fill="none"
          stroke="#3f7f52"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="82" cy="30" r="5" />
      </g>
    ),
  },
  // Milk stirred into coffee
  "kopi-malas": {
    base: "#9a5536",
    surface: (
      <path
        d="M50 51c5-5 13 1 10 9-4 10-20 10-26-1-7-14 4-31 21-32 21-1 34 18 29 37"
        fill="none"
        stroke="#f3dcc0"
        strokeWidth="8"
        strokeLinecap="round"
      />
    ),
  },
  // A heart, and a ring for the memories around it
  vallerieon: {
    base: "#f4709e",
    ring: "#ffd3e1",
    surface: (
      <g fill="#ffb3cc">
        <path d="M36 44c-9-7-13-13-10-19 3-5 9-4 11 1 3-5 9-5 11 0 2 6-3 11-12 18Z" />
        <circle cx="72" cy="30" r="6" />
        <circle cx="60" cy="80" r="8" />
      </g>
    ),
  },
  // The three corner marks of a QR code
  "qr-attendance": {
    base: "#efefef",
    surface: (
      <g fill="#1d1d1d">
        <path
          fillRule="evenodd"
          d="M20 20H44V44H20ZM25 25V39H39V25ZM56 20H80V44H56ZM61 25V39H75V25ZM20 56H44V80H20ZM25 61V75H39V61Z"
        />
        <path d="M29 29h6v6h-6ZM65 29h6v6h-6ZM29 65h6v6h-6ZM56 56h8v8h-8ZM72 56h8v8h-8ZM64 64h8v8h-8ZM56 72h8v8h-8ZM72 72h8v8h-8Z" />
      </g>
    ),
  },
  // One bill, cut into shares
  splitthebill: {
    base: "#6b4fd8",
    surface: (
      <g transform="rotate(24 50 50)">
        <path d="M50 50V-20H120V50Z" fill="#ff8f5a" />
        <path d="M50 50H120V120H50Z" fill="#a693f2" />
        <path d="M50-20V120M50 50H120" stroke="#1d1147" strokeWidth="5" />
      </g>
    ),
  },
  // A strip of film
  streamflix: {
    base: "#2b43a8",
    surface: (
      <g transform="rotate(-18 50 50)">
        <path d="M-20 30H120V70H-20Z" fill="#f6b73c" />
        <path d="M-20 37H120M-20 63H120" stroke="#2b43a8" strokeWidth="6" strokeDasharray="7 7" />
      </g>
    ),
  },
  // The app's calorie ring
  gizitron: {
    base: "#bdeaf8",
    surface: (
      <g fill="none" strokeWidth="10">
        <circle cx="50" cy="50" r="25" stroke="#8cc4de" />
        <path d="M50 25A25 25 0 1 1 25 50" stroke="#0a6fb8" strokeLinecap="round" />
      </g>
    ),
  },
};

export const plain = { base: "#8b8b8b", surface: null, ring: undefined };

export const hasPlanet = (slug: string) => slug in surfaces;

export default function ProjectPlanet({ slug, place }: { slug: string; place: string }) {
  const { base, surface, ring } = surfaces[slug] ?? plain;
  // The same planet can appear twice on a page, so its clip needs an id per place.
  const clip = `planet-${place}-${slug}`;

  return (
    <svg className="planet-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <clipPath id={clip}>
        <circle cx="50" cy="50" r="50" />
      </clipPath>
      {ring && (
        <ellipse cx="50" cy="50" rx="78" ry="19" className="planet-ring" style={{ stroke: ring }} />
      )}
      <g clipPath={`url(#${clip})`}>
        <circle cx="50" cy="50" r="50" fill={base} />
        {surface}
        {/* Drawn with the shadow on the right; globals.css turns it away from the avatar. */}
        <path
          className="planet-shade"
          fillRule="evenodd"
          d="M-60-60H160V160H-60ZM-22 50a56 56 0 0 0 112 0 56 56 0 0 0-112 0Z"
        />
      </g>
      {ring && (
        <path d="M-28 50A78 19 0 0 0 128 50" className="planet-ring" style={{ stroke: ring }} />
      )}
    </svg>
  );
}
