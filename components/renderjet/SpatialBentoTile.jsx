"use client";

import { useState } from "react";
import { ArrowUpRight, Lock, Unlock } from "lucide-react";

/**
 * Adapted from RenderJet (renderjet-ui) spatial card physics (JavaScript).
 * Renders an interactive Bento Tile that responds to container width & pointer tilt.
 */
export default function SpatialBentoTile({
  tile,
  isSelected,
  onSelect,
  effectiveCols,
  containerWidthPx,
  useSubgrid,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const spanCols = Math.min(effectiveCols, tile.colSpan);

  // Simulate @container inline-size split threshold
  const approxTileWidth = (containerWidthPx / Math.max(1, effectiveCols)) * spanCols;
  const isSplitMode = approxTileWidth >= tile.containerThreshold;

  return (
    <article
      onClick={onSelect}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -py * 6, ry: px * 6 });
      }}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        gridColumn: `span ${spanCols} / span ${spanCols}`,
        gridRow: `span ${tile.rowSpan} / span ${tile.rowSpan}`,
        transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition:
          tilt.rx === 0 && tilt.ry === 0
            ? "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)"
            : "transform 60ms linear",
      }}
      className={`group relative cursor-pointer rounded-xl border p-4 transition-colors ${
        isSelected
          ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600/20 dark:border-blue-500 dark:bg-blue-950/20"
          : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/90 dark:hover:border-zinc-700"
      }`}
    >
      <div
        className={`flex h-full justify-between gap-3 ${
          isSplitMode ? "flex-row items-center" : "flex-col items-start"
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {tile.colSpan}×{tile.rowSpan}
            </span>
            <span className="text-[11px] font-medium text-zinc-400">
              {tile.tag}
            </span>
          </div>
          <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-100">
            {tile.title}
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
            {tile.metric}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
              isSplitMode
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
            title={`@container threshold: ${tile.containerThreshold}px`}
          >
            {useSubgrid ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
            {isSplitMode ? "@split" : "@stack"}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
    </article>
  );
}
