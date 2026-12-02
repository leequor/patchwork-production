"use client";

import { useState } from "react";

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      data-motion="copy"
      data-copied={copied}
      onClick={copy}
      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-overlay px-3 py-2 font-sans text-[13px] text-ink-secondary transition-colors hover:text-ink"
      aria-label={`${label} ${value}`}
    >
      {copied ? "Copied" : label}
    </button>
  );
}
