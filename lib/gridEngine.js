/**
 * GridCraft Bento, Subgrid & @container Query Engine (Pure JavaScript)
 */

export function analyzeGridLayout({
  tiles = [],
  columns = 12,
  gapPx = 16,
  containerWidthPx = 1080,
  useSubgrid = true,
} = {}) {
  const safeCols = Math.max(2, Math.min(12, Number(columns) || 12));
  const totalCells = tiles.reduce((acc, t) => acc + t.colSpan * t.rowSpan, 0);

  // Determine effective responsive columns for current container width
  let effectiveCols = safeCols;
  let activeQuery = "@container (min-width: 1024px)";
  if (containerWidthPx < 520) {
    effectiveCols = 1;
    activeQuery = "Base Stack (< 520px)";
  } else if (containerWidthPx < 840) {
    effectiveCols = Math.min(6, safeCols);
    activeQuery = "@container (min-width: 520px)";
  }

  // Estimate rows occupied and packing efficiency
  let currentCol = 0;
  let maxRows = 1;
  for (const tile of tiles) {
    const span = Math.min(effectiveCols, tile.colSpan);
    if (currentCol + span > effectiveCols) {
      currentCol = 0;
      maxRows += tile.rowSpan;
    }
    currentCol += span;
  }

  const totalTrackSlots = Math.max(1, maxRows * effectiveCols);
  const packingDensityPct = Math.min(
    100,
    Math.round((totalCells / totalTrackSlots) * 100)
  );

  const subgridAlignedCount = useSubgrid ? tiles.length : 0;

  // Responsive track density curve across 4 viewport/container widths
  const curvePoints = [
    { width: 375, label: "375px", cols: 1, splitTiles: 0 },
    {
      width: 640,
      label: "640px",
      cols: Math.min(6, safeCols),
      splitTiles: tiles.filter((t) => t.containerThreshold <= 420).length,
    },
    {
      width: 1024,
      label: "1024px",
      cols: safeCols,
      splitTiles: tiles.filter((t) => t.containerThreshold <= 560).length,
    },
    {
      width: 1440,
      label: "1440px",
      cols: safeCols,
      splitTiles: tiles.length,
    },
  ];

  return {
    effectiveCols,
    activeQuery,
    estimatedRows: maxRows,
    totalCells,
    packingDensityPct,
    subgridAlignedCount,
    gapPx,
    curvePoints,
  };
}

export function generateGridCode({
  format = "tailwind",
  layoutName = "SaaS Bento",
  tiles = [],
  columns = 12,
  gapPx = 16,
  useSubgrid = true,
} = {}) {
  const gapRem = (gapPx / 16).toFixed(2);

  if (format === "tailwind") {
    const tileBlocks = tiles
      .map(
        (t) =>
          `  <article className="@container col-span-${t.colSpan} row-span-${t.rowSpan} grid ${
            useSubgrid ? "grid-rows-subgrid" : "grid-rows-[auto_1fr_auto]"
          } rounded-xl border border-zinc-200 bg-white p-5">\n` +
          `    <div className="@min-[${t.containerThreshold}px]:flex @min-[${t.containerThreshold}px]:items-center @min-[${t.containerThreshold}px]:justify-between gap-3">\n` +
          `      <h3 className="font-semibold">${t.title}</h3>\n` +
          `      <span className="text-xs text-zinc-500">${t.tag}</span>\n` +
          `    </div>\n` +
          `  </article>`
      )
      .join("\n");

    return `{/* GridCraft Tailwind v4 — ${layoutName} */}\n<section className="@container grid grid-cols-1 md:grid-cols-6 lg:grid-cols-${columns} gap-[${gapRem}rem]">\n${tileBlocks}\n</section>`;
  }

  if (format === "css") {
    const rules = tiles
      .map(
        (t, idx) =>
          `.bento-tile-${idx + 1} {\n  grid-column: span ${t.colSpan};\n  grid-row: span ${t.rowSpan};\n  container-type: inline-size;\n  display: grid;\n  grid-template-rows: ${
            useSubgrid ? "subgrid" : "auto 1fr auto"
          };\n}`
      )
      .join("\n\n");

    return `/* GridCraft Native CSS Grid + Subgrid + @container — ${layoutName} */\n.bento-grid {\n  display: grid;\n  grid-template-columns: repeat(${columns}, minmax(0, 1fr));\n  gap: ${gapPx}px;\n  container-type: inline-size;\n}\n\n${rules}`;
  }

  // React JSX component
  const itemsJson = JSON.stringify(
    tiles.map((t) => ({
      id: t.id,
      title: t.title,
      colSpan: t.colSpan,
      rowSpan: t.rowSpan,
      containerThreshold: t.containerThreshold,
    })),
    null,
    2
  );

  return `// GridCraft Reusable React Bento Component — ${layoutName}\nconst TILES = ${itemsJson};\n\nexport function BentoGrid() {\n  return (\n    <div className="grid grid-cols-12" style={{ gap: "${gapPx}px" }}>\n      {TILES.map((tile) => (\n        <article\n          key={tile.id}\n          style={{ gridColumn: \`span \${tile.colSpan}\`, gridRow: \`span \${tile.rowSpan}\` }}\n          className="rounded-xl border border-zinc-200 bg-white p-5"\n        >\n          <h3 className="text-sm font-semibold">{tile.title}</h3>\n        </article>\n      ))}\n    </div>\n  );\n}`;
}
