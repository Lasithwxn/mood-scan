import pytest

from app.advice import build_advice
from app.scoring import stress_level, stress_score, wellbeing_status

CLASSES = ["angry", "calm", "disgust", "fearful", "happy", "neutral", "sad", "surprised"]


def dist(**kw):
    p = {c: 0.0 for c in CLASSES}
    p.update(kw)
    return p


def test_calm_is_low_stress():
    p = dist(calm=1.0)
    assert stress_score(p) == 0
    assert stress_level(0)[0] == "low"
    assert wellbeing_status(0, p) == "healthy"


def test_fearful_is_high_stress():
    p = dist(fearful=1.0)
    score = stress_score(p)
    assert score == 100
    assert stress_level(score)[0] == "high"
    assert wellbeing_status(score, p) == "attention"


@pytest.mark.parametrize("score,key", [(10, "low"), (30, "moderate"), (55, "elevated"), (85, "high")])
def test_levels(score, key):
    assert stress_level(score)[0] == key


def test_advice_for_attention_includes_professional_support():
    p = dist(sad=0.7, fearful=0.2, neutral=0.1)
    ids = [a["id"] for a in build_advice("attention", "sad", p)]
    assert "professional" in ids
    assert len(ids) == len(set(ids))


def test_advice_for_healthy_has_no_professional_card():
    p = dist(happy=0.8, calm=0.2)
    ids = [a["id"] for a in build_advice("healthy", "happy", p)]
    assert "professional" not in ids and "joy" in ids
