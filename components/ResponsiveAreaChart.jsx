"use client";

import { useMemo, useState } from "react";

export default function ResponsiveAreaChart({ curvePoints = [] }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const chart = useMemo(() => {
    const width = 640;
    const height = 215;
    const padL = 36;
    const padR = 18;
    const padT = 18;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    const maxCols = 12;
    const toX = (i) => padL + (i / Math.max(1, curvePoints.length - 1)) * innerW;
    const toY = (val) => padT + ((maxCols - val) / maxCols) * innerH;

    const colPoints = curvePoints
      .map((p, i) => `${toX(i).toFixed(1)},${toY(p.cols).toFixed(1)}`)
      .join(" ");

    const baselineY = toY(0);
    const areaPath =
      curvePoints.length > 0
        ? `M ${toX(0).toFixed(1)},${baselineY.toFixed(1)} L ${colPoints} L ${toX(
            curvePoints.length - 1
          ).toFixed(1)},${baselineY.toFixed(1)} Z`
        : "";

    const yTicks = [0, 4, 8, 12].map((v) => ({ val: String(v), y: toY(v) }));

    return { width, height, padL, padT, innerW, innerH, colPoints, areaPath, yTicks, toX, toY };
  }, [curvePoints]);

  const hovered = hoverIdx !== null && curvePoints[hoverIdx] ? curvePoints[hoverIdx] : null;

  return (
    <div className="relative w-full">
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          Active Grid Columns Across Viewports
        </span>
        {hovered ? (
          <div className="flex items-center gap-3 rounded-md border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[11px] text-zinc-900 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
            <span>{hovered.label}</span>
            <span className="text-blue-600 dark:text-blue-400">{hovered.cols} cols</span>
            <span className="text-emerald-600 dark:text-emerald-400">{hovered.splitTiles} @split</span>
          </div>
        ) : (
          <span className="font-mono text-[11px] text-zinc-400">Hover breakpoints</span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-48 w-full select-none"
        role="img"
        aria-label="Responsive grid columns area chart"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * chart.width;
          const ratio = Math.max(0, Math.min(1, (relX - chart.padL) / chart.innerW));
          setHoverIdx(Math.round(ratio * Math.max(0, curvePoints.length - 1)));
        }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="gridAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="95%" stopColor="#2563eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {chart.yTicks.map((t) => (
          <g key={t.val}>
            <line
              x1={chart.padL}
              y1={t.y}
              x2={chart.padL + chart.innerW}
              y2={t.y}
              stroke="currentColor"
              className="text-zinc-200 dark:text-zinc-800"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={chart.padL - 8}
              y={t.y + 3}
              textAnchor="end"
              fill="currentColor"
              className="text-zinc-400 dark:text-zinc-500"
              fontSize="10"
              fontFamily="monospace"
            >
              {t.val}
            </text>
          </g>
        ))}

        {curvePoints.map((p, i) => (
          <text
            key={p.label}
            x={chart.toX(i)}
            y={chart.height - 6}
            textAnchor="middle"
            fill="currentColor"
            className="text-zinc-400 dark:text-zinc-500"
            fontSize="10"
            fontFamily="monospace"
          >
            {p.label}
          </text>
        ))}

        <path d={chart.areaPath} fill="url(#gridAreaGrad)" />
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={chart.colPoints}
        />

        {hovered && hoverIdx !== null && (
          <g>
            <line
              x1={chart.toX(hoverIdx)}
              y1={chart.padT}
              x2={chart.toX(hoverIdx)}
              y2={chart.padT + chart.innerH}
              stroke="currentColor"
              className="text-zinc-300 dark:text-zinc-700"
              strokeWidth="1"
            />
            <circle
              cx={chart.toX(hoverIdx)}
              cy={chart.toY(hovered.cols)}
              r="4.5"
              fill="#2563eb"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
