"""Runtime configuration, read from environment variables."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def _split(value: str) -> list[str]:
    return [v.strip() for v in value.split(",") if v.strip()]


@dataclass(frozen=True)
class Settings:
    model_path: Path = Path(os.getenv("MODEL_PATH", BASE_DIR / "model" / "mood_model.joblib"))
    # Comma separated list of allowed browser origins, e.g. https://my-app.vercel.app
    allowed_origins: list[str] = field(
        default_factory=lambda: _split(
            os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        )
    )
    # Regex for extra origins (handy for Vercel preview deployments).
    allowed_origin_regex: str | None = os.getenv("ALLOWED_ORIGIN_REGEX") or None
    max_upload_mb: int = int(os.getenv("MAX_UPLOAD_MB", "25"))
    # Only the first N seconds of audio are analysed (keeps CPU inference fast).
    max_audio_seconds: int = int(os.getenv("MAX_AUDIO_SECONDS", "30"))
    min_audio_seconds: float = float(os.getenv("MIN_AUDIO_SECONDS", "1.0"))
    # Load the WavLM encoder when the server starts instead of on first request.
    preload_encoder: bool = os.getenv("PRELOAD_ENCODER", "1") == "1"
    device: str = os.getenv("DEVICE", "cpu")


settings = Settings()
