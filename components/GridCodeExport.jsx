"use client";

import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { generateGridCode } from "@/lib/gridEngine";

const FORMATS = [
  { id: "tailwind", label: "Tailwind v4" },
  { id: "css", label: "CSS Subgrid" },
  { id: "react", label: "React JSX" },
];

export default function GridCodeExport({
  layoutName,
  tiles,
  columns,
  gapPx,
  useSubgrid,
  onCopySound,
}) {
  const [format, setFormat] = useState("tailwind");
  const [copied, setCopied] = useState(false);

  const code = generateGridCode({
    format,
    layoutName,
    tiles,
    columns,
    gapPx,
    useSubgrid,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopySound?.();
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const ext = format === "css" ? "css" : "jsx";
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gridcraft-${layoutName.toLowerCase().replace(/\s+/g, "-")}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-950/60">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800/80">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                format === f.id
                  ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-950 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            title="Download snippet"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <pre className="max-h-60 overflow-auto p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}
