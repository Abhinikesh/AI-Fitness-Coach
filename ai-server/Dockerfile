# ai-server/Dockerfile
# ──────────────────────────────────────────────────────────────────────────────
# Hugging Face Spaces expects the server to listen on port 7860.
# Model files are NOT baked in — they are fetched from HF Hub at startup via
# download_model.py (called from main.py).  Set HF_MODEL_REPO as a Space secret.
# ──────────────────────────────────────────────────────────────────────────────

FROM python:3.10-slim
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Install system-level dependencies required by OpenCV and MediaPipe
RUN apt-get update && apt-get install -y --no-install-recommends \
        libgl1 \
        libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies first (layer-cached as long as requirements.txt doesn't change)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source
COPY . .

# HF Spaces serves on 7860
EXPOSE 7860

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
