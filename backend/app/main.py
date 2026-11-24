"""FastAPI application: POST /api/analyze  ->  emotions, stress level, advice."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from . import __version__
from .advice import build_advice, build_wellbeing
from .audio import AudioError, SAMPLE_RATE, decode_to_mono_16k, rms
from .config import settings
from .model import MoodPredictor
from .scoring import stress_level, stress_score, wellbeing_status

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("moodscan")

ALLOWED_SUFFIXES = {
    ".wav", ".mp3", ".m4a", ".aac", ".ogg", ".oga", ".opus", ".flac", ".webm",
    ".mp4", ".mov", ".m4v", ".mkv", ".avi", ".3gp",
}

state: dict[str, MoodPredictor] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    predictor = MoodPredictor(settings.model_path, device=settings.device)
    state["predictor"] = predictor
    if settings.preload_encoder:
        try:
            predictor.load_encoder()
        except Exception:  # keep the API up; /health will show encoder_ready=false
            log.exception("Could not preload the WavLM encoder; will retry on first request")
    yield
    state.clear()


app = FastAPI(
    title="Mood Scan API",
    version=__version__,
    description="Upload a voice or video recording to estimate emotions and stress level.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_origin_regex=settings.allowed_origin_regex,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


def get_predictor() -> MoodPredictor:
    return state["predictor"]


@app.get("/")
def root():
    return {"service": "mood-scan-api", "version": __version__, "docs": "/docs"}


@app.get("/health")
def health():
    predictor = state.get("predictor")
    return {
        "status": "ok",
        "version": __version__,
        "model_loaded": predictor is not None,
        "encoder_ready": bool(predictor and predictor.ready),
    }


@app.post("/api/analyze")
async def analyze(file: UploadFile = File(...)):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix and suffix not in ALLOWED_SUFFIXES:
        raise HTTPException(415, f"Unsupported file type '{suffix}'. Upload an audio or video file.")

    limit = settings.max_upload_mb * 1024 * 1024
    data = await file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(413, f"File is too large (max {settings.max_upload_mb} MB).")
    if not data:
        raise HTTPException(400, "The uploaded file is empty.")

    try:
        wave = decode_to_mono_16k(data, suffix, max_seconds=settings.max_audio_seconds)
    except AudioError as exc:
        raise HTTPException(422, str(exc)) from exc

    duration = len(wave) / SAMPLE_RATE
    if duration < settings.min_audio_seconds:
        raise HTTPException(422, "The recording is too short. Please record at least 3 seconds of speech.")
    if rms(wave) < 1e-3:
        raise HTTPException(422, "We couldn't hear any speech in that recording.")

    predictor = get_predictor()
    try:
        results = predictor.predict(wave)
    except Exception as exc:
        log.exception("Inference failed")
        raise HTTPException(500, "The model could not process this recording.") from exc

    return build_response(predictor.classes, results, duration)


def build_response(classes: list[str], results, duration: float) -> dict:
    mean = np.mean([r.probs for r in results], axis=0)
    probs = {c: float(p) for c, p in zip(classes, mean)}
    emotions = [{"label": c, "score": round(p, 4)} for c, p in sorted(probs.items(), key=lambda kv: -kv[1])]
    dominant = emotions[0]

    score = stress_score(probs)
    level_key, level_label = stress_level(score)
    status = wellbeing_status(score, probs)

    timeline = []
    for r in results:
        wp = {c: float(p) for c, p in zip(classes, r.probs)}
        top = max(wp, key=wp.get)
        timeline.append({"t": round(r.start, 1), "stress": stress_score(wp), "emotion": top})

    return {
        "duration_seconds": round(duration, 1),
        "windows": len(results),
        "emotions": emotions,
        "dominant": dominant,
        "stress": {"score": score, "level": level_key, "label": level_label},
        "wellbeing": build_wellbeing(status),
        "advice": build_advice(status, dominant["label"], probs),
        "timeline": timeline,
        "disclaimer": "Mood Scan is an educational tool, not a medical device. It cannot diagnose any condition.",
    }
