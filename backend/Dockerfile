# Works on Hugging Face Spaces (Docker SDK), Render, Railway, Fly.io, or any Docker host.
FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Hugging Face Spaces runs containers as uid 1000
RUN useradd -m -u 1000 user
USER user
ENV HOME=/home/user PATH=/home/user/.local/bin:$PATH \
    HF_HOME=/home/user/.cache/huggingface \
    PYTHONUNBUFFERED=1
WORKDIR $HOME/app

COPY --chown=user requirements.txt .
RUN pip install --no-cache-dir --extra-index-url https://download.pytorch.org/whl/cpu torch \
    && pip install --no-cache-dir -r requirements.txt

# Bake the WavLM weights into the image so cold starts don't have to download them
RUN python -c "from transformers import AutoFeatureExtractor, WavLMModel as M; \
AutoFeatureExtractor.from_pretrained('microsoft/wavlm-base-plus'); M.from_pretrained('microsoft/wavlm-base-plus')"

COPY --chown=user app ./app
COPY --chown=user model ./model

ENV PORT=7860
EXPOSE 7860
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
