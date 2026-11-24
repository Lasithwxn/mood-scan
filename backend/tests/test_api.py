"""API tests. The WavLM encoder is replaced by a deterministic stub so no download is needed,
but the real classifier head from model/mood_model.joblib is exercised."""

import io
import shutil
import wave

import numpy as np
import pytest
from fastapi.testclient import TestClient

from app import main
from app.config import settings
from app.model import MoodPredictor


def make_wav(seconds=4.0, sr=16000, amp=0.3) -> bytes:
    t = np.linspace(0, seconds, int(sr * seconds), endpoint=False)
    samples = (amp * np.sin(2 * np.pi * 220 * t) * 32767).astype(np.int16)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(samples.tobytes())
    return buf.getvalue()


@pytest.fixture()
def client(monkeypatch):
    def fake_embed(self, wav):
        rng = np.random.default_rng(int(abs(wav).sum() * 1000) % 2**32)
        return rng.normal(size=1536).astype(np.float32)

    monkeypatch.setattr(MoodPredictor, "_embed", fake_embed)
    monkeypatch.setattr(MoodPredictor, "load_encoder", lambda self: None)
    monkeypatch.setattr(settings.__class__, "preload_encoder", False, raising=False)
    with TestClient(main.app) as c:
        yield c


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["model_loaded"] is True


@pytest.mark.skipif(shutil.which("ffmpeg") is None, reason="ffmpeg not installed")
def test_analyze_wav(client):
    r = client.post("/api/analyze", files={"file": ("voice.wav", make_wav(7), "audio/wav")})
    assert r.status_code == 200, r.text
    body = r.json()
    assert len(body["emotions"]) == 8
    assert abs(sum(e["score"] for e in body["emotions"]) - 1) < 0.01
    assert 0 <= body["stress"]["score"] <= 100
    assert body["wellbeing"]["status"] in {"healthy", "watch", "attention"}
    assert 1 <= len(body["advice"]) <= 5
    assert body["windows"] == 3  # 7 s -> 3 s + 3 s + 1 s tail
    assert len(body["timeline"]) == body["windows"]


@pytest.mark.skipif(shutil.which("ffmpeg") is None, reason="ffmpeg not installed")
def test_silence_rejected(client):
    r = client.post("/api/analyze", files={"file": ("quiet.wav", make_wav(4, amp=0.0), "audio/wav")})
    assert r.status_code == 422


def test_bad_extension(client):
    r = client.post("/api/analyze", files={"file": ("notes.pdf", b"%PDF", "application/pdf")})
    assert r.status_code == 415


def test_empty_file(client):
    r = client.post("/api/analyze", files={"file": ("a.wav", b"", "audio/wav")})
    assert r.status_code == 400
