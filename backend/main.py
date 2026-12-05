import os
import sys
from pathlib import Path
from typing import Any, Dict, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# 1. Resolve repository root and add it to sys.path so root packages
#    (models, pipeline, experiments, tests) can be imported cleanly
REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

# 2. Centralize paths to your root-level folders
PATHS: Dict[str, Path] = {
    "repo_root": REPO_ROOT,
    "backend": Path(__file__).resolve().parent,
    "data": REPO_ROOT / "data",
    "data_processed": REPO_ROOT / "data" / "processed",
    "results": REPO_ROOT / "results",
    "pipeline": REPO_ROOT / "pipeline",
    "experiments": REPO_ROOT / "experiments",
    "checkpoints": REPO_ROOT / "checkpoints",
    "models": REPO_ROOT / "models",
    "tests": REPO_ROOT / "tests",
}

app = FastAPI(title="Tri-Modal Oncology Synergy API")

# 3. Allow requests from the deployed frontend and local dev
default_origins = [
    "https://synergy-trimodel-14.onrender.com",
    "http://localhost:5173",
    "http://localhost:4173",
]
env_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_URL", "").split(",")
    if origin.strip()
]
allowed_origins = list(dict.fromkeys(default_origins + env_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictionRequest(BaseModel):
    drug1: str
    drug2: str
    cell_line: str


def run_inference(drug1: str, drug2: str, cell_line: str) -> Dict[str, Any]:
    """
    Hook your actual model / checkpoint / data / pipeline modules here.
    Example imports once your modules have __init__.py or valid modules:
        from models.some_model import load_model
        from pipeline.some_loader import load_features
    Example checkpoint path:
        checkpoint_file = PATHS["checkpoints"] / "best_model.pt"
    """
    return {
        "drug1": drug1,
        "drug2": drug2,
        "cell_line": cell_line,
        "synergy_score": 14.2,
        "is_synergistic": True,
        "tox_risk": 18.5,
        "clinical_verdict": "Low Toxicity Risk & Synergistic Candidate",
        "available_root_folders": {
            name: path.exists() for name, path in PATHS.items()
        },
    }


@app.get("/")
def root() -> Dict[str, str]:
    return {"status": "ok", "service": "synergy-trimodel-backend"}


@app.get("/health")
def health() -> Dict[str, Any]:
    return {
        "status": "healthy",
        "folders_present": {
            name: path.exists() for name, path in PATHS.items()
        },
    }


@app.get("/folders")
def list_root_folders() -> Dict[str, List[str]]:
    """Helpful diagnostic route to verify what files exist in each root folder on Render."""
    summary: Dict[str, List[str]] = {}
    for name in ("data", "results", "pipeline", "experiments", "checkpoints", "models", "tests"):
        folder = PATHS[name]
        if folder.exists() and folder.is_dir():
            summary[name] = sorted([p.name for p in folder.iterdir()])[:25]
        else:
            summary[name] = []
    return summary


@app.post("/predict")
def predict(payload: PredictionRequest) -> Dict[str, Any]:
    try:
        d1 = payload.drug1.strip()
        d2 = payload.drug2.strip()
        cell = payload.cell_line.strip()
        if not d1 or not d2 or not cell:
            raise HTTPException(
                status_code=400,
                detail="drug1, drug2, and cell_line must all be non-empty.",
            )
        return run_inference(d1, d2, cell)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
