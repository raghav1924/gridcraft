# GridCraft

> **CSS Bento Grid, Subgrid & `@container` Query Visual Architect** — Compose 12-column Bento layouts visually, scrub container widths to test `@container` split/stack thresholds live, lock inner tracks with CSS `subgrid`, and export **Tailwind v4 `@container`**, **Native CSS Subgrid**, and **React JSX**.

Built with **JavaScript** (Next.js 15 + React 19 + Tailwind CSS), reusable components from **RenderJoy** (`sound-engine.js`) and **RenderJet** (`SpatialBentoTile.jsx`), and a lightweight **FastAPI** (`Python`) backend.

---

## Screenshots

### Studio Overview
![GridCraft Studio Overview](docs/screenshots/01-studio-overview.png)

### Full Workbench & Metallic Footer
![GridCraft Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Key Features

- **Interactive 12-Column Bento & Subgrid Engine (`lib/gridEngine.js`)**:
  - Calculates effective responsive columns, row count, packing density %, and `@container` breakpoint states across `375px`–`1440px`.
  - Toggle `grid-rows-subgrid` track locking and customize `colSpan`, `rowSpan`, `@container` split threshold, and `gap` per tile.
- **Live Container Width Scrubber**:
  - Jump between `375px` (Mobile), `640px` (Tablet), and `1080px` (Desktop) or scrub continuously to watch tiles switch between `@stack` and `@split`.
- **Reusable Personal Packages Integrated**:
  - **RenderJet** (`components/renderjet/SpatialBentoTile.jsx`): Pointer-reactive 3D spatial Bento tile cards.
  - **RenderJoy** (`lib/renderjoy/sound-engine.js`): Zero-asset Web Audio API tactile click & haptic synthesizer.
- **`shadcn/ui` Responsive Area Chart (`components/ResponsiveAreaChart.jsx`)**:
  - Plots active grid columns and `@split` tile coverage across breakpoints with hover inspection.
- **Production Code Export (`components/GridCodeExport.jsx`)**:
  - One-click copy & download for **Tailwind v4 (`@container` + `grid-rows-subgrid`)**, **Native CSS Subgrid**, and **React JSX**.
- **Lightweight FastAPI Backend (`backend/main.py`)**:
  - Serves curated & custom Bento layouts (`GET /api/layouts`, `POST /api/layouts`, `DELETE /api/layouts/{id}`) with graceful local fallback.

---

## Quick Start

### 1. Frontend (Next.js + JavaScript)
```bash
npm install
npm run dev
# Open http://localhost:8095
```

### 2. Backend (FastAPI + Python, optional)
```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
backend/.venv/bin/uvicorn backend.main:app --host 127.0.0.1 --port 8096
```

### 3. Run Tests & Build
```bash
npm test
npm run build
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## Author

Built by **Jatin Sharma** ([https://jatinsh.netlify.app/](https://jatinsh.netlify.app/)) • MIT License
