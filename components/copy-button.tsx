"use client";

import { useState } from "react";

export function CopyButton({ label, text }: { label: string; text?: string }) {
  const [status, setStatus] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text ?? window.location.href);
      setStatus("Copied");
    } catch { setStatus("Copy failed. Select the text or address bar instead."); }
  };
  return <span className="pr-copy"><button type="button" onClick={copy}>{label}</button><span role="status" aria-live="polite">{status}</span></span>;
}
