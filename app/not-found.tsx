import Link from "next/link";
import Icon from "@/app/components/Icon";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

// Replaces the default 404, which repaints the body white in light mode.
export default function NotFound() {
  return (
    <main className="archive-page" id="top">
      <div className="archive-content not-found-content">
        <p className="project-detail-label">ERROR 404</p>
        <h1 className="archive-heading">
          Lost in space<span className="title-period">.</span>
        </h1>
        <p className="archive-intro">
          This page doesn&apos;t exist, or it has moved. The projects are still where you left them.
        </p>
        <div className="detail-actions">
          <Link href="/project" className="detail-action primary">
            See all projects{" "}
            <span aria-hidden="true">
              <Icon name="arrow-up-right" />
            </span>
          </Link>
          <Link href="/" className="detail-action">
            Back to home{" "}
            <span aria-hidden="true">
              <Icon name="arrow-up-right" />
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
