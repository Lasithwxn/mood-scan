# Architecture

```mermaid
flowchart LR
  U[User] -->|upload / record| FE[React app · Vercel]
  FE -->|POST /api/analyze| API[FastAPI · Docker host]
  API --> FF[ffmpeg: decode to 16 kHz mono]
  FF --> W[3 s windows]
  W --> WL[WavLM base-plus · layers 4-8 · mean+std]
  WL --> CL[LogReg + MLP soft vote · temperature]
  CL --> SC[scoring.py: stress score + status]
  SC --> AD[advice.py: tailored cards]
  AD -->|JSON| FE
```

## Why two deployments?
WavLM needs PyTorch (hundreds of MB) which exceeds Vercel's serverless function limits, so the static frontend lives on Vercel
and the model service runs in a container (Hugging Face Spaces or Render).

## Backend modules
| File | Responsibility |
|---|---|
| `app/main.py` | HTTP routes, validation, response assembly |
| `app/audio.py` | ffmpeg decoding, loudness check |
| `app/model.py` | Loads the joblib, WavLM embedding, classification |
| `app/scoring.py` | Emotion → stress score / wellbeing status |
| `app/advice.py` | Advice content and selection rules |
| `app/config.py` | Environment settings |

## Frontend modules
| Path | Responsibility |
|---|---|
| `src/App.jsx` | Phase state: idle → analysing → results |
| `src/api/client.js` | `analyzeFile`, `warmUp` (wakes sleeping hosts) |
| `src/components/` | Hero, Uploader, Recorder, Analyzing, Results, StressGauge, EmotionBars, Timeline, AdviceCard |
| `src/assets/Illustrations.jsx` | SVG art for each advice card and the hero |
| `src/data/sample.js` | Offline sample result |

## Privacy
Uploads are processed in memory/temp files and deleted immediately; nothing is stored or logged. Keep it that way if you add analytics.
