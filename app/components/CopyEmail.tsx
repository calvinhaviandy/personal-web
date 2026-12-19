"use client";

import { useEffect, useState } from "react";

type Status = "idle" | "copied" | "failed";

const labels: Record<Status, string> = {
  idle: "Copy",
  copied: "Copied",
  failed: "Copy failed",
};

const announcements: Record<Status, string> = {
  idle: "",
  copied: "Email address copied",
  failed: "Could not copy the email address",
};

// For visitors whose mailto link opens nothing because no mail app is set up.
export default function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <>
      <button type="button" className="copy-email" onClick={copy}>
        {labels[status]}
        <span className="visually-hidden"> email address</span>
      </button>
      <span className="visually-hidden" role="status">
        {announcements[status]}
      </span>
    </>
  );
}
