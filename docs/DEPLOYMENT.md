# Deployment guide (GitHub + Vercel + backend host)

## 0. Push to GitHub
```bash
cd mood-scan
git init && git add . && git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<you>/mood-scan.git
git push -u origin main
```
The model file is ~6.5 MB, so normal git is fine.

## 1. Backend on Hugging Face Spaces (free, recommended)
1. Create a new **Space** → SDK **Docker** → blank template.
2. Add the backend files to the Space repo root (copy the *contents* of `backend/`: `Dockerfile`, `app/`, `model/`, `requirements.txt`).
3. Add this header at the top of the Space's `README.md`:
   ```yaml
   ---
   title: Mood Scan API
   sdk: docker
   app_port: 7860
   ---
   ```
4. In **Settings → Variables**, add `ALLOWED_ORIGINS` = `https://<your-app>.vercel.app`.
5. Wait for the build. Your API URL is `https://<user>-<space>.hf.space`. Check `/health`.

Free Spaces sleep after inactivity; the first request may take ~30-60 s (the site shows a "waking up" note).

### Alternative: Render
New → **Web Service** → connect the repo → Runtime **Docker**, root directory `backend`. Add `ALLOWED_ORIGINS`. Use at least a 2 GB RAM plan.

## 2. Frontend on Vercel
1. **Add New → Project** → import your GitHub repo.
2. **Root Directory:** `frontend` (framework auto-detected as Vite).
3. **Environment Variables:** `VITE_API_URL` = your backend URL (no trailing slash).
4. Deploy. Every push to `main` redeploys automatically.

## 3. Connect them
- Backend `ALLOWED_ORIGINS` must contain your exact Vercel URL (no trailing slash).
- For preview deployments also set `ALLOWED_ORIGIN_REGEX=https://your-app-.*\.vercel\.app`.
- Changing `VITE_API_URL` requires a redeploy (it's baked in at build time).

## Troubleshooting
| Symptom | Fix |
|---|---|
| "Can't reach the analysis server" | Backend asleep or URL wrong; open `<API>/health` |
| CORS error in browser console | `ALLOWED_ORIGINS` doesn't match the Vercel URL |
| 422 "couldn't find any audio" | File has no audio track / unsupported codec |
| Out-of-memory crash | Use a plan with ≥ 2 GB RAM; lower `MAX_AUDIO_SECONDS` |
| Warnings about scikit-learn version | Keep `scikit-learn==1.6.1` |
