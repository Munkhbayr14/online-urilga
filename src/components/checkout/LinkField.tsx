"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";

/** A link with a copy button. Only render it in the browser: it needs the page's origin. */
export function LinkField({ label, path }: { label: string; path: string }) {
  const url = `${window.location.origin}${path}`;
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers / insecure origins: select it so the host can copy by hand.
      inputRef.current?.select();
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-neutral-600">{label}</p>
      <div className="flex items-center gap-2 rounded-2xl bg-neutral-100 p-1.5 pl-4">
        <input
          ref={inputRef}
          readOnly
          value={url}
          aria-label={label}
          onFocus={(event) => event.target.select()}
          className="min-w-0 flex-1 bg-transparent text-sm font-medium text-neutral-900 outline-none"
        />
        <button
          type="button"
          onClick={copy}
          className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold text-white transition ${
            copied ? "bg-emerald-600" : "bg-neutral-950 hover:bg-neutral-800"
          }`}
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Хуулсан" : "Хуулах"}
        </button>
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? "Холбоос хуулагдлаа" : ""}
      </span>
    </div>
  );
}
