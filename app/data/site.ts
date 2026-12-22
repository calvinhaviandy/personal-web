import type { Metadata } from "next";

export const siteUrl = "https://calvinhaviandy.vercel.app";

// Open Graph fields every page shares. A page that sets `openGraph` replaces the
// layout's whole object, so pages spread these in instead of repeating them.
export const sharedOpenGraph = {
  siteName: "Calvin Haviandy",
  locale: "en_US",
  type: "website",
  images: [
    {
      url: "/image/og.png",
      width: 1200,
      height: 630,
      alt: "Calvin Haviandy, full-stack developer and designer",
    },
  ],
} satisfies Metadata["openGraph"];
