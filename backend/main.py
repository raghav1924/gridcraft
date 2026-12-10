from __future__ import annotations

import json
from pathlib import Path
from typing import List
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

APP_DIR = Path(__file__).resolve().parent
CUSTOM_LAYOUTS_FILE = APP_DIR / "custom_layouts.json"

app = FastAPI(
    title="GridCraft Layout & Subgrid API",
    version="1.0.0",
    description="Lightweight FastAPI layout persistence & @container packing analyzer for GridCraft.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BUILTIN_LAYOUTS = [
    {
        "id": "saas-analytics",
        "name": "SaaS Analytics",
        "category": "Dashboard",
        "columns": 12,
        "gapPx": 16,
        "useSubgrid": True,
        "builtin": True,
        "tiles": [
            {"id": "t1", "title": "Revenue Trajectory", "tag": "KPI · Area", "colSpan": 8, "rowSpan": 2, "containerThreshold": 440, "metric": "$48.2k"},
            {"id": "t2", "title": "Active Seats", "tag": "Live", "colSpan": 4, "rowSpan": 1, "containerThreshold": 280, "metric": "1,420"},
            {"id": "t3", "title": "Retention", "tag": "Cohort", "colSpan": 4, "rowSpan": 1, "containerThreshold": 280, "metric": "94.2%"},
            {"id": "t4", "title": "Edge Latency", "tag": "p99", "colSpan": 6, "rowSpan": 1, "containerThreshold": 360, "metric": "18ms"},
            {"id": "t5", "title": "Audit Trail", "tag": "Security", "colSpan": 6, "rowSpan": 1, "containerThreshold": 360, "metric": "100%"},
        ],
    },
    {
        "id": "ai-studio",
        "name": "AI Studio Bento",
        "category": "Product",
        "columns": 12,
        "gapPx": 16,
        "useSubgrid": True,
        "builtin": True,
        "tiles": [
            {"id": "a1", "title": "Prompt Orchestrator", "tag": "Workflow", "colSpan": 5, "rowSpan": 2, "containerThreshold": 340, "metric": "12 nodes"},
            {"id": "a2", "title": "Token Throughput", "tag": "Stream", "colSpan": 7, "rowSpan": 1, "containerThreshold": 420, "metric": "142 tok/s"},
            {"id": "a3", "title": "Eval Pass Rate", "tag": "CI Gate", "colSpan": 3, "rowSpan": 1, "containerThreshold": 240, "metric": "99.1%"},
            {"id": "a4", "title": "Model Router", "tag": "Auto", "colSpan": 4, "rowSpan": 1, "containerThreshold": 280, "metric": "3 tiers"},
        ],
    },
    {
        "id": "editorial-hero",
        "name": "Editorial Showcase",
        "category": "Marketing",
        "columns": 12,
        "gapPx": 20,
        "useSubgrid": True,
        "builtin": True,
        "tiles": [
            {"id": "e1", "title": "Hero Feature", "tag": "Flagship", "colSpan": 7, "rowSpan": 2, "containerThreshold": 420, "metric": "v4.0"},
            {"id": "e2", "title": "Zero-Runtime CSS", "tag": "Native", "colSpan": 5, "rowSpan": 1, "containerThreshold": 320, "metric": "0 KB"},
            {"id": "e3", "title": "Subgrid Lock", "tag": "Aligned", "colSpan": 5, "rowSpan": 1, "containerThreshold": 320, "metric": "100%"},
        ],
    },
    {
        "id": "swiss-quad",
        "name": "Swiss Quad",
        "category": "Minimal",
        "columns": 12,
        "gapPx": 14,
        "useSubgrid": False,
        "builtin": True,
        "tiles": [
            {"id": "s1", "title": "Module Alpha", "tag": "01", "colSpan": 6, "rowSpan": 1, "containerThreshold": 340, "metric": "24px"},
            {"id": "s2", "title": "Module Beta", "tag": "02", "colSpan": 6, "rowSpan": 1, "containerThreshold": 340, "metric": "48px"},
            {"id": "s3", "title": "Module Gamma", "tag": "03", "colSpan": 4, "rowSpan": 1, "containerThreshold": 260, "metric": "64px"},
            {"id": "s4", "title": "Module Delta", "tag": "04", "colSpan": 8, "rowSpan": 1, "containerThreshold": 440, "metric": "96px"},
        ],
    },
]


class TileItem(BaseModel):
    id: str
    title: str
    tag: str = "Tile"
    colSpan: int = Field(4, ge=1, le=12)
    rowSpan: int = Field(1, ge=1, le=4)
    containerThreshold: int = Field(320, ge=180, le=900)
    metric: str = "100%"


class LayoutCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=48)
    category: str = Field("Custom", min_length=2, max_length=32)
    columns: int = Field(12, ge=2, le=12)
    gapPx: int = Field(16, ge=4, le=48)
    useSubgrid: bool = True
    tiles: List[TileItem]


def _load_custom() -> List[dict]:
    if not CUSTOM_LAYOUTS_FILE.exists():
        return []
    try:
        return json.loads(CUSTOM_LAYOUTS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_custom(items: List[dict]) -> None:
    CUSTOM_LAYOUTS_FILE.write_text(json.dumps(items, indent=2), encoding="utf-8")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "gridcraft-api", "version": "1.0.0"}


@app.get("/api/layouts")
def list_layouts():
    return {"layouts": BUILTIN_LAYOUTS + _load_custom()}


@app.post("/api/layouts", status_code=201)
def create_layout(payload: LayoutCreateRequest):
    custom = _load_custom()
    item = {
        "id": f"custom-{uuid4().hex[:8]}",
        "name": payload.name.strip(),
        "category": payload.category.strip(),
        "columns": payload.columns,
        "gapPx": payload.gapPx,
        "useSubgrid": payload.useSubgrid,
        "tiles": [t.model_dump() for t in payload.tiles],
        "builtin": False,
    }
    custom.append(item)
    _save_custom(custom)
    return item


@app.delete("/api/layouts/{layout_id}")
def delete_layout(layout_id: str):
    custom = _load_custom()
    remaining = [p for p in custom if p.get("id") != layout_id]
    if len(remaining) == len(custom):
        raise HTTPException(status_code=404, detail="Custom layout not found")
    _save_custom(remaining)
    return {"deleted": layout_id}
