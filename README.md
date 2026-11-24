# 🎙️ Mood Scan

Upload (or record) a **voice note or video** and Mood Scan estimates **eight emotions**, a **0-100 stress score**, and shows
**gentle wellbeing advice** with illustrations. If the result looks unhealthy (high stress, sustained sadness or anxiety), the advice
includes self-care steps and when to seek professional help.

> ⚕️ Mood Scan is an educational project, **not a medical device**. It cannot diagnose any condition.

```
┌───────────────┐   file    ┌──────────────────────────────┐
│ React (Vite)  │ ────────▶ │ FastAPI                      │
│ on Vercel     │ ◀──────── │ ffmpeg → WavLM → mood_model  │
└───────────────┘   JSON    │ → stress score → advice      │
                            └──────────────────────────────┘
                              Docker host (HF Spaces / Render)
```

## Features
- Drag-and-drop upload **or** in-browser microphone recording (audio and video files: WAV, MP3, M4A, MP4, MOV, WEBM...)
- 8 emotions: angry, calm, disgust, fearful, happy, neutral, sad, surprised
- Stress gauge (Low / Moderate / Elevated / High) and a per-3-second stress timeline
- Wellbeing status (healthy / watch / needs care) with tailored advice cards and illustrations
- "See a sample result" button so the UI works without a backend
- Tests, CI, Dockerfile and deploy guides

## Repository layout
```
mood-scan/
├── backend/            FastAPI service
│   ├── app/            main.py, model.py, audio.py, scoring.py, advice.py, config.py
│   ├── model/          mood_model.joblib  (your trained classifier head)
│   ├── tests/          pytest suite
│   ├── Dockerfile
│   └── requirements*.txt
├── frontend/           React + Vite app (deploys to Vercel)
│   └── src/            components/, assets/ (SVG art), api/, data/, utils/
├── docs/               ARCHITECTURE.md, MODEL.md, DEPLOYMENT.md
└── .github/workflows/  CI
```

## Run locally
Requirements: Python 3.11+, Node 20+, **ffmpeg** on your PATH.

```bash
# 1) Backend  (first start downloads microsoft/wavlm-base-plus, ~380 MB)
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 2) Frontend (new terminal)
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:8000
npm install
npm run dev                   # http://localhost:5173
```

API docs are at http://localhost:8000/docs.

## API
`POST /api/analyze`  (multipart form, field `file`)

```jsonc
{
  "duration_seconds": 12.0,
  "emotions": [{ "label": "fearful", "score": 0.34 }, ...],   // sorted, sums to 1
  "dominant": { "label": "fearful", "score": 0.34 },
  "stress": { "score": 62.4, "level": "elevated", "label": "Elevated" },
  "wellbeing": { "status": "attention", "headline": "...", "summary": "..." },
  "advice": [{ "id": "breathing", "image": "breathing", "title": "...", "body": "...", "steps": ["..."] }],
  "timeline": [{ "t": 0, "stress": 48, "emotion": "neutral" }, ...]
}
```
`GET /health` reports `model_loaded` and `encoder_ready`.

## Deploy (summary)
Vercel can't run PyTorch (function size limit), so the app is split in two:

1. **Backend → Hugging Face Spaces (Docker, free)** or Render: uses `backend/Dockerfile`.
2. **Frontend → Vercel**: import the GitHub repo, set **Root Directory = `frontend`**, add env var `VITE_API_URL` = your backend URL.
3. Set `ALLOWED_ORIGINS` on the backend to your Vercel URL.

Step-by-step instructions: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Configuration
| Where | Variable | Purpose |
|---|---|---|
| frontend | `VITE_API_URL` | Backend base URL |
| backend | `ALLOWED_ORIGINS` | Comma-separated allowed browser origins |
| backend | `ALLOWED_ORIGIN_REGEX` | Optional, e.g. Vercel preview URLs |
| backend | `MAX_UPLOAD_MB` / `MAX_AUDIO_SECONDS` | Limits (default 25 MB / 30 s) |
| backend | `PRELOAD_ENCODER` | `1` loads WavLM at startup |

## Tests
```bash
cd backend && pip install -r requirements-dev.txt && pytest
cd frontend && npm run build
```

## Known limitations
- The supplied model is **voice-only** (WavLM audio features). For video uploads, the audio track is analysed; faces are not.
- Emotion models trained on acted speech (e.g. RAVDESS-style data) can be less accurate on spontaneous speech and accents.
- The stress score is a transparent heuristic over emotion probabilities (see [docs/MODEL.md](docs/MODEL.md)), not a clinical measure.

## License
MIT. See [LICENSE](LICENSE).
