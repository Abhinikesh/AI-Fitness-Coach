"""
ai-server/download_model.py
Downloads trained model artefacts from Hugging Face Hub at container startup.

Set the HF_MODEL_REPO environment variable to point at your model repository.
If the files are already present locally they are skipped (idempotent).
"""

import os

HF_MODEL_REPO = os.environ.get("HF_MODEL_REPO", "Abhinikesh/argus-exercise-model")
MODEL_DIR = "models"

FILES_TO_DOWNLOAD = [
    "exercise_classifier.pkl",
    "labels.json",
    "label_encoder.pkl",
    "model_meta.json",
]


def download_models():
    """Download all model files from HuggingFace Hub if not already present."""
    try:
        from huggingface_hub import hf_hub_download
    except ImportError:
        print("[download_model] huggingface_hub is not installed — skipping download.")
        print("[download_model] Add 'huggingface_hub' to requirements.txt.")
        return

    if not HF_MODEL_REPO:
        print("[download_model] HF_MODEL_REPO is not set — skipping download.")
        return

    os.makedirs(MODEL_DIR, exist_ok=True)

    for filename in FILES_TO_DOWNLOAD:
        local_path = os.path.join(MODEL_DIR, filename)
        if os.path.exists(local_path):
            print(f"[download_model] {filename} already exists locally, skipping download.")
            continue

        print(f"[download_model] Downloading {filename} from {HF_MODEL_REPO} ...")
        try:
            downloaded_path = hf_hub_download(
                repo_id=HF_MODEL_REPO,
                filename=filename,
                local_dir=MODEL_DIR,
            )
            print(f"[download_model] Saved to {downloaded_path}")
        except Exception as exc:
            print(f"[download_model] Could not download {filename}: {exc}")


if __name__ == "__main__":
    download_models()
