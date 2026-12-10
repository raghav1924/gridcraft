"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookmarkPlus,
  Github,
  Grid,
  Layers,
  Mail,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { analyzeGridLayout } from "@/lib/gridEngine";
import { BUILTIN_LAYOUTS } from "@/lib/presets";
import { playRenderJoySound } from "@/lib/renderjoy/sound-engine";
import SpatialBentoTile from "@/components/renderjet/SpatialBentoTile";
import ResponsiveAreaChart from "@/components/ResponsiveAreaChart";
import GridCodeExport from "@/components/GridCodeExport";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8096";

function GridCraftLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="11" height="8" rx="2" fill="currentColor" />
      <rect x="16" y="3" width="5" height="8" rx="2" fill="#2563eb" />
      <rect x="3" y="13" width="6" height="8" rx="2" fill="currentColor" fillOpacity="0.45" />
      <rect x="11" y="13" width="10" height="8" rx="2" fill="currentColor" fillOpacity="0.8" />
    </svg>
  );
}

const NAV_ITEMS = [
  { id: "canvas", label: "Bento Canvas" },
  { id: "inspector", label: "Tile Inspector" },
  { id: "chart", label: "Area Chart" },
  { id: "export", label: "Export" },
];

export default function GridCraftPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeNav, setActiveNav] = useState("canvas");

  const [layouts, setLayouts] = useState(BUILTIN_LAYOUTS);
  const [selectedLayoutId, setSelectedLayoutId] = useState(BUILTIN_LAYOUTS[0].id);
  const [columns, setColumns] = useState(BUILTIN_LAYOUTS[0].columns);
  const [gapPx, setGapPx] = useState(BUILTIN_LAYOUTS[0].gapPx);
  const [useSubgrid, setUseSubgrid] = useState(BUILTIN_LAYOUTS[0].useSubgrid);
  const [tiles, setTiles] = useState(BUILTIN_LAYOUTS[0].tiles);
  const [selectedTileId, setSelectedTileId] = useState(BUILTIN_LAYOUTS[0].tiles[0].id);

  const [containerWidthPx, setContainerWidthPx] = useState(1080);
  const [apiOnline, setApiOnline] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/layouts`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.layouts)) {
          setLayouts(data.layouts);
          setApiOnline(true);
        }
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentLayout = useMemo(
    () => layouts.find((l) => l.id === selectedLayoutId) || layouts[0],
    [layouts, selectedLayoutId]
  );

  const selectedTile = useMemo(
    () => tiles.find((t) => t.id === selectedTileId) || tiles[0],
    [tiles, selectedTileId]
  );

  const analysis = useMemo(
    () =>
      analyzeGridLayout({
        tiles,
        columns,
        gapPx,
        containerWidthPx,
        useSubgrid,
      }),
    [tiles, columns, gapPx, containerWidthPx, useSubgrid]
  );

  const selectPreset = (layout) => {
    setSelectedLayoutId(layout.id);
    setColumns(layout.columns);
    setGapPx(layout.gapPx);
    setUseSubgrid(layout.useSubgrid);
    setTiles(layout.tiles);
    if (layout.tiles[0]) setSelectedTileId(layout.tiles[0].id);
    playRenderJoySound("select", soundEnabled);
  };

  const updateSelectedTile = (patch) => {
    if (!selectedTile) return;
    setTiles((prev) =>
      prev.map((t) => (t.id === selectedTile.id ? { ...t, ...patch } : t))
    );
  };

  const addTile = () => {
    const id = `tile-${Date.now()}`;
    const next = {
      id,
      title: `Module ${tiles.length + 1}`,
      tag: "Custom",
      colSpan: 4,
      rowSpan: 1,
      containerThreshold: 320,
      metric: "New",
    };
    setTiles((prev) => [...prev, next]);
    setSelectedTileId(id);
    playRenderJoySound("click", soundEnabled);
  };

  const removeSelectedTile = () => {
    if (tiles.length <= 1 || !selectedTile) return;
    const remaining = tiles.filter((t) => t.id !== selectedTile.id);
    setTiles(remaining);
    setSelectedTileId(remaining[0].id);
    playRenderJoySound("click", soundEnabled);
  };

  const handleSaveLayout = async (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSaving(true);
    const payload = {
      name: trimmed,
      category: "Custom",
      columns,
      gapPx,
      useSubgrid,
      tiles,
    };

    try {
      if (apiOnline) {
        const res = await fetch(`${API_BASE}/api/layouts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = await res.json();
          setLayouts((prev) => [...prev, created]);
          setSelectedLayoutId(created.id);
          setNewName("");
          setSaving(false);
          playRenderJoySound("success", soundEnabled);
          return;
        }
      }
    } catch {
      // fallback
    }

    const localItem = { ...payload, id: `local-${Date.now()}`, builtin: false };
    setLayouts((prev) => [...prev, localItem]);
    setSelectedLayoutId(localItem.id);
    setNewName("");
    setSaving(false);
    playRenderJoySound("success", soundEnabled);
  };

  const handleDeleteLayout = async (id) => {
    if (apiOnline && !id.startsWith("local-")) {
      try {
        await fetch(`${API_BASE}/api/layouts/${id}`, { method: "DELETE" });
      } catch {
        // ignore
      }
    }
    setLayouts((prev) => prev.filter((l) => l.id !== id));
    if (selectedLayoutId === id) selectPreset(BUILTIN_LAYOUTS[0]);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 transition-colors dark:bg-[#09090B] dark:text-zinc-50">
      {/* Planes-inspired Centered Floating Pill Navbar */}
      <div className="sticky top-0 z-40 flex justify-center px-4 pt-4 pb-2">
        <header className="flex w-full max-w-4xl items-center justify-between gap-4 rounded-full border border-zinc-200/90 bg-white/90 px-4 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.04)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white">
              <GridCraftLogo className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">GridCraft</span>
          </div>

          <nav className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  playRenderJoySound("click", soundEnabled);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeNav === item.id
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline ? "bg-emerald-500" : "bg-zinc-400"
                }`}
              />
              {apiOnline ? "FastAPI" : "Local"}
            </span>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title="Toggle RenderJoy Web Audio feedback"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setDarkMode((v) => !v);
                playRenderJoySound(darkMode ? "toggleOff" : "toggleOn", soundEnabled);
              }}
              aria-label="Toggle theme"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              CSS Grid · Subgrid · @container Queries · JavaScript
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              Bento Grid &amp; @container Visual Architect
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Compose 12-column Bento layouts, scrub container widths to test{" "}
              <code className="font-mono text-xs text-zinc-800 dark:text-zinc-200">@container</code>{" "}
              thresholds, and export Tailwind v4 or CSS Subgrid code.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addTile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Tile
            </button>
            <button
              type="button"
              onClick={() => selectPreset(currentLayout)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Layout
            </button>
          </div>
        </div>

        {/* shadcn/ui 4-Column KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Active Columns</span>
              <Grid className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {analysis.effectiveCols} cols
            </div>
            <p className="mt-1 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
              {analysis.activeQuery}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Packing Density</span>
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {analysis.packingDensityPct}%
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              {tiles.length} tiles · {analysis.estimatedRows} rows
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Subgrid Lock</span>
              <Layers className="h-3.5 w-3.5 text-zinc-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {useSubgrid ? "Enabled" : "Manual"}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              {analysis.subgridAlignedCount} track-locked tiles
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Container Width</span>
              <Monitor className="h-3.5 w-3.5 text-zinc-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {containerWidthPx}px
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Gap: {gapPx}px
            </p>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Rail (4 cols): Presets + Tile Inspector */}
          <div className="space-y-6 lg:col-span-4">
            {/* Presets */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-semibold">Layout Presets</h2>
                </div>
                <span className="font-mono text-xs text-zinc-400">{layouts.length} grids</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {layouts.map((l) => {
                  const active = l.id === selectedLayoutId;
                  return (
                    <div
                      key={l.id}
                      onClick={() => selectPreset(l)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && selectPreset(l)}
                      className={`group relative cursor-pointer rounded-lg border p-2.5 transition-all ${
                        active
                          ? "border-zinc-950 bg-zinc-950 text-white shadow-xs dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold">{l.name}</span>
                        {!l.builtin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteLayout(l.id);
                            }}
                            className="opacity-70 hover:text-rose-500 hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <div
                        className={`mt-1 flex items-center justify-between font-mono text-[10px] ${
                          active ? "text-zinc-300 dark:text-zinc-600" : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        <span className="truncate">{l.category}</span>
                        <span>{l.tiles.length} tiles</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSaveLayout} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Save custom grid..."
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <button
                  type="submit"
                  disabled={saving || !newName.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </form>
            </div>

            {/* Selected Tile & Grid Controls */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                  <h2 className="text-sm font-semibold">
                    Tile Inspector ({selectedTile?.title})
                  </h2>
                </div>
                {tiles.length > 1 && (
                  <button
                    type="button"
                    onClick={removeSelectedTile}
                    className="rounded-md border border-zinc-200 p-1 text-zinc-400 hover:text-rose-600 dark:border-zinc-800"
                    title="Delete selected tile"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {selectedTile && (
                <div className="space-y-4">
                  <div>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium text-zinc-600 dark:text-zinc-300">Column Span</span>
                      <span className="font-mono font-semibold">{selectedTile.colSpan} / {columns}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={columns}
                      step={1}
                      value={selectedTile.colSpan}
                      onChange={(e) => updateSelectedTile({ colSpan: Number(e.target.value) })}
                      className="grid-slider w-full"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium text-zinc-600 dark:text-zinc-300">Row Span</span>
                      <span className="font-mono font-semibold">{selectedTile.rowSpan} rows</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={1}
                      value={selectedTile.rowSpan}
                      onChange={(e) => updateSelectedTile({ rowSpan: Number(e.target.value) })}
                      className="grid-slider w-full"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium text-zinc-600 dark:text-zinc-300">@container Split Threshold</span>
                      <span className="font-mono font-semibold">{selectedTile.containerThreshold}px</span>
                    </div>
                    <input
                      type="range"
                      min={200}
                      max={640}
                      step={20}
                      value={selectedTile.containerThreshold}
                      onChange={(e) => updateSelectedTile({ containerThreshold: Number(e.target.value) })}
                      className="grid-slider w-full"
                    />
                  </div>

                  <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium text-zinc-600 dark:text-zinc-300">Grid Gap</span>
                      <span className="font-mono font-semibold">{gapPx}px</span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={32}
                      step={2}
                      value={gapPx}
                      onChange={(e) => setGapPx(Number(e.target.value))}
                      className="grid-slider w-full"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-950">
                    <span>Lock Inner Tracks (grid-rows-subgrid)</span>
                    <input
                      type="checkbox"
                      checked={useSubgrid}
                      onChange={(e) => setUseSubgrid(e.target.checked)}
                      className="h-4 w-4 accent-blue-600"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Right Workspace (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Live Interactive Bento Canvas + Container Width Scrubber */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold">Live Bento Canvas</h2>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    {containerWidthPx}px
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setContainerWidthPx(375)}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
                  >
                    <Smartphone className="h-3 w-3" /> 375px
                  </button>
                  <button
                    type="button"
                    onClick={() => setContainerWidthPx(640)}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
                  >
                    <Tablet className="h-3 w-3" /> 640px
                  </button>
                  <button
                    type="button"
                    onClick={() => setContainerWidthPx(1080)}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
                  >
                    <Monitor className="h-3 w-3" /> 1080px
                  </button>
                  <input
                    type="range"
                    min={320}
                    max={1200}
                    step={20}
                    value={containerWidthPx}
                    onChange={(e) => setContainerWidthPx(Number(e.target.value))}
                    className="grid-slider w-28"
                  />
                </div>
              </div>

              {/* Simulated Container Frame */}
              <div className="flex justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div
                  style={{
                    width: `${Math.min(100, (containerWidthPx / 1080) * 100)}%`,
                    gridTemplateColumns: `repeat(${analysis.effectiveCols}, minmax(0, 1fr))`,
                    gap: `${gapPx}px`,
                  }}
                  className="grid transition-all duration-200"
                >
                  {tiles.map((tile) => (
                    <SpatialBentoTile
                      key={tile.id}
                      tile={tile}
                      isSelected={tile.id === selectedTile?.id}
                      onSelect={() => {
                        setSelectedTileId(tile.id);
                        playRenderJoySound("click", soundEnabled);
                      }}
                      effectiveCols={analysis.effectiveCols}
                      containerWidthPx={containerWidthPx}
                      useSubgrid={useSubgrid}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Area Chart + Code Export */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Responsive Track &amp; @container Area Chart</h2>
                <span className="font-mono text-[11px] text-zinc-400">375px → 1440px</span>
              </div>
              <ResponsiveAreaChart curvePoints={analysis.curvePoints} />
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Production Code Export</h2>
                <span className="font-mono text-xs text-zinc-400">
                  {currentLayout?.name} · {tiles.length} tiles
                </span>
              </div>
              <GridCodeExport
                layoutName={currentLayout?.name || "Custom"}
                tiles={tiles}
                columns={columns}
                gapPx={gapPx}
                useSubgrid={useSubgrid}
                onCopySound={() => playRenderJoySound("success", soundEnabled)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Planes-style Halftone / Metallic Giant Wordmark Footer */}
      <footer className="mt-14 border-t border-zinc-200 bg-white pt-14 dark:border-zinc-800 dark:bg-[#09090B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-12 md:grid-cols-6">
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <GridCraftLogo className="h-5 w-5" />
                <span className="text-sm font-semibold tracking-tight">GridCraft</span>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                Visual CSS Bento Grid, <code className="font-mono text-zinc-700 dark:text-zinc-300">subgrid</code> &amp;{" "}
                <code className="font-mono text-zinc-700 dark:text-zinc-300">@container</code> architect for modern Next.js &amp; Tailwind v4 teams.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Architect</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>12-Column Bento</li>
                <li>CSS Subgrid Lock</li>
                <li>@container Scrubber</li>
                <li>Packing Density</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Ecosystem</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>RenderJet Spatial</li>
                <li>RenderJoy Audio</li>
                <li>Tailwind v4</li>
                <li>shadcn/ui Cards</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Export</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>Tailwind v4 @min</li>
                <li>Native CSS Subgrid</li>
                <li>React JSX</li>
                <li>JSON Presets</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Project</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>FastAPI Backend</li>
                <li>Pure JavaScript</li>
                <li>MIT License</li>
                <li>Open Source</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/80 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span>© 2026 GridCraft. Built by Jatin Sharma.</span>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/raghav1924/gridcraft"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://jatinsh.netlify.app/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="Contact"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Sculptural Metallic Giant Wordmark (Planes style) */}
        <div className="relative w-full overflow-hidden pt-4">
          <svg viewBox="0 0 1200 175" className="block w-full select-none" aria-label="GRIDCRAFT">
            <defs>
              <linearGradient id="gridMetallic" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#18181b" />
                <stop offset="18%" stopColor="#a1a1aa" />
                <stop offset="32%" stopColor="#09090b" />
                <stop offset="50%" stopColor="#e4e4e7" />
                <stop offset="68%" stopColor="#18181b" />
                <stop offset="85%" stopColor="#a1a1aa" />
                <stop offset="100%" stopColor="#09090b" />
              </linearGradient>
              <linearGradient id="gridFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="72%" stopColor="white" stopOpacity="0.88" />
                <stop offset="100%" stopColor="white" stopOpacity="0.06" />
              </linearGradient>
              <mask id="gridMask">
                <rect width="1200" height="175" fill="url(#gridFade)" />
              </mask>
            </defs>
            <g mask="url(#gridMask)">
              <text
                x="600"
                y="155"
                textAnchor="middle"
                fill="url(#gridMetallic)"
                fontSize="174"
                fontWeight="900"
                letterSpacing="-7"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
              >
                GRIDCRAFT
              </text>
            </g>
          </svg>
        </div>
      </footer>
    </div>
  );
}
