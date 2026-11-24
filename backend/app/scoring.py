"""Turn emotion probabilities into a 0-100 stress score and a wellbeing status.

The mapping is a transparent heuristic (NOT a clinical measure): every emotion
contributes a fixed "stress weight" and the score is the probability-weighted
average of those weights.
"""

from __future__ import annotations

from typing import Mapping

# How much each emotion contributes to perceived stress (0 = none, 1 = max).
STRESS_WEIGHTS: dict[str, float] = {
    "calm": 0.00,
    "happy": 0.05,
    "neutral": 0.20,
    "surprised": 0.45,
    "disgust": 0.60,
    "sad": 0.65,
    "angry": 0.85,
    "fearful": 1.00,
}

NEGATIVE = {"sad", "angry", "fearful", "disgust"}

# (upper bound exclusive, key, label)
STRESS_LEVELS = [
    (30, "low", "Low"),
    (50, "moderate", "Moderate"),
    (70, "elevated", "Elevated"),
    (101, "high", "High"),
]


def stress_score(probs: Mapping[str, float]) -> float:
    total = sum(probs.values()) or 1.0
    score = sum(STRESS_WEIGHTS.get(k, 0.2) * v for k, v in probs.items()) / total
    return round(100 * score, 1)


def stress_level(score: float) -> tuple[str, str]:
    for upper, key, label in STRESS_LEVELS:
        if score < upper:
            return key, label
    return "high", "High"


def wellbeing_status(score: float, probs: Mapping[str, float]) -> str:
    """'healthy' | 'watch' | 'attention'."""
    negative_mass = sum(v for k, v in probs.items() if k in NEGATIVE)
    if score >= 60 or negative_mass >= 0.65:
        return "attention"
    if score >= 35 or negative_mass >= 0.40:
        return "watch"
    return "healthy"
