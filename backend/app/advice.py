"""General wellbeing guidance shown with the results.

This is educational self-care guidance, not a diagnosis or treatment plan.
`image` keys map to illustrations in frontend/src/assets/Illustrations.jsx.
"""

from __future__ import annotations

from typing import Mapping

from .scoring import NEGATIVE

CARDS: dict[str, dict] = {
    "breathing": {
        "title": "Slow your breathing",
        "body": "Slow, long exhales switch on the body's rest-and-digest response and can ease tension within minutes.",
        "steps": [
            "Breathe in through your nose for 4 seconds.",
            "Hold gently for 4 seconds.",
            "Breathe out slowly through your mouth for 6-8 seconds.",
            "Repeat for 2-5 minutes, twice a day or whenever you feel wound up.",
        ],
    },
    "mindful": {
        "title": "Take a mindful pause",
        "body": "Grounding pulls attention out of racing thoughts and back into the present moment.",
        "steps": [
            "Name 5 things you can see, 4 you can touch, 3 you can hear.",
            "Relax your jaw, drop your shoulders, unclench your hands.",
            "Try a 5-10 minute guided meditation or body scan.",
        ],
    },
    "sleep": {
        "title": "Protect your sleep",
        "body": "Poor sleep amplifies stress and low mood, and stress in turn disrupts sleep. Breaking the loop helps both.",
        "steps": [
            "Keep a regular bedtime and wake-up time, even at weekends.",
            "Put screens away 60 minutes before bed and keep the room cool and dark.",
            "Limit caffeine after midday and heavy meals late at night.",
            "Aim for 7-9 hours; if you regularly can't sleep, mention it to a doctor.",
        ],
    },
    "nature": {
        "title": "Move and get daylight",
        "body": "Gentle exercise and natural light lift mood and burn off stress hormones.",
        "steps": [
            "Take a 20-30 minute walk outside, ideally in the morning.",
            "Stretch or do light yoga for 10 minutes between study or work blocks.",
            "Aim for around 150 minutes of moderate activity a week.",
        ],
    },
    "connect": {
        "title": "Talk to someone you trust",
        "body": "Sharing what you're carrying with a friend, family member or mentor lightens the load more than most people expect.",
        "steps": [
            "Message or call one person today, even for 10 minutes.",
            "Say plainly how you've been feeling; you don't need a solution.",
            "Join a group, club or class to make regular, low-pressure contact.",
        ],
    },
    "hydrate": {
        "title": "Fuel your body",
        "body": "Dehydration, skipped meals and too much caffeine can mimic or worsen anxiety and fatigue.",
        "steps": [
            "Drink water regularly through the day (pale-yellow urine is a good sign).",
            "Eat regular balanced meals with protein, whole grains, fruit and vegetables.",
            "Cut back on energy drinks and late coffee.",
        ],
    },
    "professional": {
        "title": "Consider professional support",
        "body": "If stress, sadness or anxiety lasts more than two weeks or gets in the way of daily life, a doctor or mental-health professional can help. Asking for help is a strength.",
        "steps": [
            "Book an appointment with a GP, counsellor or psychologist (many universities offer free counselling).",
            "Write down your symptoms, how long they've lasted, and what makes them better or worse.",
            "If you ever feel unsafe or think about harming yourself, contact your local emergency number or a crisis line right away (findahelpline.com lists services by country).",
        ],
    },
    "joy": {
        "title": "Keep doing what works",
        "body": "Your voice sounds relaxed and positive. Small habits protect that balance over time.",
        "steps": [
            "Note what helped you feel good recently and repeat it.",
            "Keep time for hobbies, friends and rest in your weekly routine.",
            "Check in with yourself regularly; a brief scan every week or two is plenty.",
        ],
    },
}

# Emotion -> most relevant cards (in priority order)
EMOTION_CARDS: dict[str, list[str]] = {
    "fearful": ["breathing", "mindful", "connect"],
    "angry": ["breathing", "nature", "mindful"],
    "sad": ["connect", "nature", "sleep"],
    "disgust": ["mindful", "nature", "connect"],
    "surprised": ["mindful", "breathing"],
    "neutral": ["nature", "hydrate"],
    "calm": ["joy", "hydrate"],
    "happy": ["joy", "nature"],
}

HEADLINES = {
    "healthy": (
        "Sounding balanced",
        "Nothing in this recording suggests unusual strain. Keep up the habits that look after you.",
    ),
    "watch": (
        "Some signs of strain",
        "There are mild signs of stress or low mood in this recording. A few small self-care steps can help.",
    ),
    "attention": (
        "Worth paying attention to",
        "This recording shows noticeable signs of stress or low mood. Please be kind to yourself, try the steps below, and consider speaking to someone if this feels familiar.",
    ),
}


def build_wellbeing(status: str) -> dict:
    headline, summary = HEADLINES[status]
    return {"status": status, "headline": headline, "summary": summary}


def build_advice(status: str, dominant: str, probs: Mapping[str, float]) -> list[dict]:
    ids: list[str] = []

    def add(card_id: str) -> None:
        if card_id not in ids:
            ids.append(card_id)

    # Second most likely negative emotion can add a relevant card too.
    ranked = sorted(probs, key=probs.get, reverse=True)

    for cid in EMOTION_CARDS.get(dominant, []):
        add(cid)
    for emo in ranked[1:3]:
        if emo in NEGATIVE and probs[emo] >= 0.2:
            add(EMOTION_CARDS[emo][0])

    if status in ("watch", "attention"):
        add("sleep")
        add("hydrate")
    if status == "attention":
        add("professional")
        # lead with the support card so it isn't buried
        ids.remove("professional")
        ids.insert(min(2, len(ids)), "professional")
    if status == "healthy":
        add("joy")

    return [{"id": cid, "image": cid, **CARDS[cid]} for cid in ids[:5]]
