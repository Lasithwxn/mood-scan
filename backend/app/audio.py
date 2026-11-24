"""Decode any uploaded audio/video file into 16 kHz mono float32 samples.

Video files work too: ffmpeg simply drops the video stream and keeps the audio.
"""

from __future__ import annotations

import shutil
import subprocess
import tempfile
from pathlib import Path

import numpy as np

SAMPLE_RATE = 16_000


class AudioError(ValueError):
    """Raised when the upload can't be turned into usable audio."""


def decode_to_mono_16k(data: bytes, suffix: str = "", max_seconds: int | None = None) -> np.ndarray:
    if shutil.which("ffmpeg") is None:  # pragma: no cover - environment problem
        raise RuntimeError("ffmpeg is not installed on the server")

    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / f"input{suffix or '.bin'}"
        src.write_bytes(data)

        cmd = ["ffmpeg", "-v", "error", "-i", str(src), "-vn", "-ac", "1", "-ar", str(SAMPLE_RATE)]
        if max_seconds:
            cmd += ["-t", str(max_seconds)]
        cmd += ["-f", "f32le", "-"]

        try:
            proc = subprocess.run(cmd, capture_output=True, timeout=120, check=False)
        except subprocess.TimeoutExpired as exc:
            raise AudioError("Decoding the file took too long.") from exc

    if proc.returncode != 0 or not proc.stdout:
        raise AudioError("We couldn't find any audio in that file. Try another recording.")

    wave = np.frombuffer(proc.stdout, dtype=np.float32).copy()
    return wave


def rms(wave: np.ndarray) -> float:
    if wave.size == 0:
        return 0.0
    return float(np.sqrt(np.mean(np.square(wave))))
