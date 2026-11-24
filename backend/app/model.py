"""Loads `mood_model.joblib` and turns a waveform into emotion probabilities.

The joblib bundle holds *only the classifier head*:

    pipelines   2 sklearn pipelines (LogReg + MLP), each expecting 1536 features
    weights     soft-vote weights for the pipelines
    temperature probability softening factor
    encoder     'microsoft/wavlm-base-plus'  (downloaded from Hugging Face)
    feature_spec{'mode': 'set', 'layers': [4..8]}
    train_sec   3.0  (training clip length)

The 1536 features = 768 (WavLM hidden size) x 2 (mean + std over time) of the
average of hidden-state layers 4-8.  See docs/MODEL.md for the assumptions made
here; if your training notebook pooled differently, edit `_embed` only.
"""

from __future__ import annotations

import logging
import threading
from dataclasses import dataclass
from pathlib import Path

import joblib
import numpy as np

from .audio import SAMPLE_RATE

log = logging.getLogger("moodscan.model")


@dataclass
class WindowResult:
    start: float
    probs: np.ndarray  # shape (n_classes,)


class MoodPredictor:
    def __init__(self, model_path: Path, device: str = "cpu") -> None:
        bundle = joblib.load(model_path)
        self.classes: list[str] = list(bundle["classes"])
        self.pipelines = bundle["pipelines"]
        self.weights = np.asarray(bundle["weights"], dtype=np.float64)
        self.weights = self.weights / self.weights.sum()
        self.temperature: float = float(bundle.get("temperature", 1.0))
        self.encoder_name: str = bundle.get("encoder", "microsoft/wavlm-base-plus")
        self.layers: list[int] = list(bundle["feature_spec"]["layers"])
        self.train_sec: float = float(bundle.get("train_sec", 3.0))
        self.device = device

        for pipe in self.pipelines:
            if list(pipe.classes_) != self.classes:
                raise ValueError("Pipeline class order does not match bundle['classes']")

        self._extractor = None
        self._encoder = None
        self._lock = threading.Lock()

    # ------------------------------------------------------------------ encoder
    def load_encoder(self) -> None:
        """Download (first run only) and load WavLM. Safe to call repeatedly."""
        with self._lock:
            if self._encoder is not None:
                return
            import torch  # imported lazily so unit tests don't need torch
            from transformers import AutoFeatureExtractor, WavLMModel

            log.info("Loading encoder %s ...", self.encoder_name)
            self._extractor = AutoFeatureExtractor.from_pretrained(self.encoder_name)
            self._encoder = WavLMModel.from_pretrained(self.encoder_name).to(self.device).eval()
            torch.set_grad_enabled(False)
            log.info("Encoder ready.")

    @property
    def ready(self) -> bool:
        return self._encoder is not None

    def _embed(self, wave: np.ndarray) -> np.ndarray:
        """3-second waveform -> 1536-d feature vector (mean+std of layers 4-8 average)."""
        import torch

        self.load_encoder()
        inputs = self._extractor(wave, sampling_rate=SAMPLE_RATE, return_tensors="pt")
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        with torch.no_grad():
            out = self._encoder(**inputs, output_hidden_states=True)
        hidden = torch.stack([out.hidden_states[i] for i in self.layers]).mean(dim=0)[0]  # (T, 768)
        feat = torch.cat([hidden.mean(dim=0), hidden.std(dim=0)])
        return feat.cpu().numpy().astype(np.float32)

    # --------------------------------------------------------------- classifier
    def classify(self, features: np.ndarray) -> np.ndarray:
        """(n, 1536) features -> (n, n_classes) calibrated probabilities."""
        features = np.atleast_2d(features)
        probs = sum(w * p.predict_proba(features) for w, p in zip(self.weights, self.pipelines))
        if self.temperature != 1.0:
            probs = np.power(np.clip(probs, 1e-9, 1.0), 1.0 / self.temperature)
            probs = probs / probs.sum(axis=1, keepdims=True)
        return probs

    # ------------------------------------------------------------------ public
    def windows(self, wave: np.ndarray) -> list[tuple[float, np.ndarray]]:
        """Split audio into non-overlapping `train_sec` windows (last one padded if >= 1s)."""
        size = int(self.train_sec * SAMPLE_RATE)
        out: list[tuple[float, np.ndarray]] = []
        for start in range(0, len(wave), size):
            chunk = wave[start : start + size]
            if len(chunk) < SAMPLE_RATE and out:  # drop a tiny tail
                break
            if len(chunk) < size:
                chunk = np.pad(chunk, (0, size - len(chunk)))
            out.append((start / SAMPLE_RATE, chunk))
        return out

    def predict(self, wave: np.ndarray) -> list[WindowResult]:
        wins = self.windows(wave)
        feats = np.stack([self._embed(chunk) for _, chunk in wins])
        probs = self.classify(feats)
        return [WindowResult(start=t, probs=p) for (t, _), p in zip(wins, probs)]
