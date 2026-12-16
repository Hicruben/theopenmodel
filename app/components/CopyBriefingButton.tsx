"use client";

import { useState } from "react";

export function CopyBriefingButton({ text, label = "Copy briefing" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { /* ignore clipboard permission errors */ }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="mono"
      style={{
        fontSize: 11,
        letterSpacing: ".05em",
        textTransform: "uppercase",
        padding: "8px 14px",
        border: `1px solid ${copied ? "var(--win)" : "var(--rule-strong)"}`,
        background: copied ? "rgba(76, 192, 109, 0.14)" : "var(--panel)",
        color: copied ? "var(--win)" : "var(--ink)",
        cursor: "pointer",
      }}
    >
      {copied ? "Copied to clipboard ✓" : label}
    </button>
  );
}
