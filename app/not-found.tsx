import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

// Replaces the default 404, which repaints the body white in light mode.
export default function NotFound() {
  return (
    <main className="archive-page" id="top">
      <div className="archive-content not-found-content">
        <h1 className="page-heading">
          Lost in space<span className="title-period">.</span>
        </h1>
        <p className="archive-intro">
          This page doesn&apos;t exist, or it has moved. The projects are still where you left them.
        </p>
        <div className="detail-actions">
          <Link href="/project" className="detail-action primary">
            See all projects
          </Link>
          <Link href="/" className="detail-action">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
