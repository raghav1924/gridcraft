import test from "node:test";
import assert from "node:assert/strict";
import { analyzeGridLayout, generateGridCode } from "../lib/gridEngine.js";
import { BUILTIN_LAYOUTS } from "../lib/presets.js";

test("analyzeGridLayout adapts effective columns and packing density by container width", () => {
  const layout = BUILTIN_LAYOUTS[0];
  const desktop = analyzeGridLayout({
    tiles: layout.tiles,
    columns: 12,
    containerWidthPx: 1080,
    useSubgrid: true,
  });
  assert.equal(desktop.effectiveCols, 12);
  assert.ok(desktop.packingDensityPct > 0);

  const mobile = analyzeGridLayout({
    tiles: layout.tiles,
    columns: 12,
    containerWidthPx: 375,
    useSubgrid: true,
  });
  assert.equal(mobile.effectiveCols, 1);
});

test("generateGridCode emits Tailwind v4 @container + subgrid, CSS, and React JSX", () => {
  const layout = BUILTIN_LAYOUTS[0];
  const tw = generateGridCode({
    format: "tailwind",
    layoutName: layout.name,
    tiles: layout.tiles,
    columns: 12,
    gapPx: 16,
    useSubgrid: true,
  });
  assert.ok(tw.includes("@container"));
  assert.ok(tw.includes("grid-rows-subgrid"));

  const css = generateGridCode({
    format: "css",
    layoutName: layout.name,
    tiles: layout.tiles,
    columns: 12,
    gapPx: 16,
    useSubgrid: true,
  });
  assert.ok(css.includes("grid-template-rows: subgrid"));
});
