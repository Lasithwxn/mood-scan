# Model notes

## What's inside `backend/model/mood_model.joblib`
| Key | Value |
|---|---|
| `classes` | angry, calm, disgust, fearful, happy, neutral, sad, surprised |
| `pipelines` | StandardScaler → LogisticRegression (C=0.03) and StandardScaler → MLP (256 hidden), 1536 input features each |
| `weights` | `[0.5, 0.5]` soft vote |
| `temperature` | `1.7` |
| `encoder` | `microsoft/wavlm-base-plus` |
| `feature_spec` | `{mode: "set", layers: [4,5,6,7,8]}` |
| `train_sec` | `3.0` |
| `w_voice`, `face_min_conf` | `0.6`, `0.45` — settings for a **face model that is not in this file** |

The file stores only the classifier *head*. The WavLM encoder is downloaded from Hugging Face at runtime.

## Inference pipeline (`backend/app/model.py`)
1. ffmpeg decodes the upload to 16 kHz mono (video → audio track), first 30 s only.
2. Audio is cut into 3-second windows (matches `train_sec`).
3. Each window → WavLM → hidden states of layers 4-8 **averaged** → **mean + std over time** → 768 × 2 = **1536** features.
4. Both pipelines give probabilities → weighted average → temperature softening (`p^(1/T)`, renormalised).
5. Window probabilities are averaged for the overall result; each window also feeds the timeline.

## ⚠️ Assumptions to verify against your training code
The joblib doesn't record how features were pooled, so these were inferred from the shapes (1536 = 2 × 768):
- **Layer combination**: layers 4-8 are *averaged* (`mode: "set"`, `weights: None`). If you concatenated or weighted them, edit `_embed`.
- **Pooling**: mean then std over time, in that order.
- **Temperature**: applied as `p ** (1/T)`. If you applied it to logits, edit `classify`.
- **Layer indexing**: `hidden_states[i]` where index 0 is the CNN/embedding output.
- **Normalisation**: the Hugging Face feature extractor's defaults.

If predictions look off for clips you know, compare `_embed()` output with your training notebook's features for the same file first.

## scikit-learn version
The model was pickled with scikit-learn **1.6.1**; `requirements.txt` pins it to avoid version-mismatch warnings or wrong results.

## Stress score (`backend/app/scoring.py`)
`score = 100 × Σ P(emotion) × weight(emotion)`

| Emotion | Weight | | Emotion | Weight |
|---|---|---|---|---|
| calm | 0.00 | | disgust | 0.60 |
| happy | 0.05 | | sad | 0.65 |
| neutral | 0.20 | | angry | 0.85 |
| surprised | 0.45 | | fearful | 1.00 |

Levels: <30 Low · 30-50 Moderate · 50-70 Elevated · ≥70 High.
Wellbeing status: `attention` if score ≥ 60 or negative-emotion mass ≥ 65 %; `watch` if score ≥ 35 or ≥ 40 %; otherwise `healthy`.
These weights are a judgement call, tune them in one place.

## Adding the face model later
Run a face-emotion model on video frames, then blend with the voice probabilities using `w_voice = 0.6`, ignoring faces below
`face_min_conf = 0.45`. The natural place is a new function in `main.py` before `build_response`.

## Editing the advice
All wording lives in `backend/app/advice.py`; illustrations are SVG components in `frontend/src/assets/Illustrations.jsx`.
Have a qualified clinician review the text before any real-world use.
