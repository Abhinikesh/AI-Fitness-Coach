# ai-server/model_loader.py
# ============================================================
#  ModelLoader — finds, loads, and wraps a trained classifier.
#
#  Supported model formats (checked in this order):
#    1. exercise_classifier.h5   — TensorFlow / Keras
#    2. exercise_classifier.keras — TensorFlow / Keras (SavedModel format)
#    3. exercise_classifier.pkl  — scikit-learn (via pickle)
#
#  If none are found the loader sets is_loaded=False and the
#  caller falls back to the rule-based detector transparently.
# ============================================================

import os
import json

import numpy as np


class ModelLoader:
    """
    Loads a trained exercise-classification model from the models/ directory.

    The caller should check ``is_loaded`` before calling ``predict()``.
    When ``is_loaded`` is False, ``predict()`` returns None and the
    caller must use rule-based detection instead.
    """

    # Model filenames to search for, in priority order
    _TF_FILENAMES  = ("exercise_classifier.h5", "exercise_classifier.keras")
    _SKL_FILENAME  = "exercise_classifier.pkl"
    _LABELS_FILE   = "labels.json"

    def __init__(self, model_dir: str = "models"):
        self.model_dir  : str        = model_dir
        self.model                   = None
        self.model_type : str | None = None   # 'tensorflow' | 'sklearn' | None
        self.is_loaded  : bool       = False
        self.label_map  : dict       = {}     # {"0": "pushups", "1": "squats", ...}

        self._load_model()

    # ── Public interface ──────────────────────────────────────────

    def predict(self, feature_vector) -> dict | None:
        """
        Run inference on a 1-D feature vector.

        Returns:
            {"exercise_id": str, "confidence": float}  — or None on failure.
        """
        if not self.is_loaded or self.model is None:
            return None

        try:
            if self.model_type == "tensorflow":
                return self._predict_tf(feature_vector)

            if self.model_type == "sklearn":
                return self._predict_sklearn(feature_vector)

        except Exception as exc:
            print(f"[ModelLoader] Prediction error: {exc}")

        return None

    def get_status(self) -> dict:
        """Return a status dict suitable for the /model-status endpoint."""
        return {
            "is_loaded"  : self.is_loaded,
            "model_type" : self.model_type,
            "model_dir"  : self.model_dir,
            "num_classes": len(self.label_map),
        }

    # ── Internal loading logic ────────────────────────────────────

    def _download_from_huggingface(self) -> bool:
        """Download model files from HuggingFace Hub if HF_MODEL_REPO is set.

        Returns True if the download was attempted (even partially),
        False if skipped or if huggingface_hub is not installed.
        """
        try:
            from huggingface_hub import hf_hub_download

            repo_id = os.getenv("HF_MODEL_REPO", "")
            if not repo_id:
                return False

            print(f"[ModelLoader] Downloading model from HuggingFace: {repo_id}")
            os.makedirs(self.model_dir, exist_ok=True)

            files_to_download = [
                "exercise_classifier.pkl",
                "labels.json",
                "label_encoder.pkl",
                "model_meta.json",
            ]

            for filename in files_to_download:
                try:
                    hf_hub_download(
                        repo_id=repo_id,
                        filename=filename,
                        local_dir=self.model_dir,
                    )
                    print(f"[ModelLoader] Downloaded {filename}")
                except Exception as e:
                    print(f"[ModelLoader] Could not download {filename}: {e}")

            return True
        except ImportError:
            print("[ModelLoader] huggingface_hub not installed")
            return False
        except Exception as e:
            print(f"[ModelLoader] HuggingFace download failed: {e}")
            return False

    def _load_model(self):
        """Attempt to load a model file; silently fall back on any failure."""
        # ── Download from HuggingFace if local model is missing ───
        local_model = os.path.join(self.model_dir, self._SKL_FILENAME)
        if not os.path.exists(local_model):
            print("[ModelLoader] Local model not found, trying HuggingFace...")
            self._download_from_huggingface()

        # ── Try TensorFlow ────────────────────────────────────────
        for filename in self._TF_FILENAMES:
            path = os.path.join(self.model_dir, filename)
            if os.path.isfile(path):
                if self._try_load_tensorflow(path):
                    self._load_label_map()
                    return
                # file exists but failed to load — try next

        # ── Try scikit-learn ─────────────────────────────────────
        path = os.path.join(self.model_dir, self._SKL_FILENAME)
        if os.path.isfile(path):
            if self._try_load_sklearn(path):
                self._load_label_map()
                return

        # ── No model found ────────────────────────────────────────
        print(
            "[ModelLoader] No trained model found in "
            f"'{self.model_dir}/' — using rule-based fallback detection."
        )
        self.is_loaded = False

    def _try_load_tensorflow(self, path: str) -> bool:
        """Return True if the TF model loaded successfully."""
        try:
            import tensorflow as tf  # optional dependency
            self.model      = tf.keras.models.load_model(path)
            self.model_type = "tensorflow"
            self.is_loaded  = True
            print(f"[ModelLoader] Loaded TensorFlow model from '{path}'")
            return True
        except ImportError:
            print(
                "[ModelLoader] TensorFlow is not installed — "
                "skipping .h5/.keras model. "
                "Install it with: pip install tensorflow"
            )
        except Exception as exc:
            print(f"[ModelLoader] Failed to load TensorFlow model '{path}': {exc}")
        return False

    def _try_load_sklearn(self, path: str) -> bool:
        """Return True if the sklearn model loaded successfully."""
        try:
            try:
                import sklearn
                print(f"[ModelLoader] scikit-learn version: {sklearn.__version__}")
            except ImportError:
                print("[ModelLoader] scikit-learn not installed - cannot load pkl model")
                print("[ModelLoader] Add scikit-learn to requirements.txt")
                return False

            import pickle
            with open(path, "rb") as fh:
                self.model = pickle.load(fh)
            self.model_type = "sklearn"
            self.is_loaded  = True
            print(f"[ModelLoader] Loaded sklearn model from '{path}'")
            return True
        except Exception as exc:
            print(f"[ModelLoader] Failed to load sklearn model '{path}': {exc}")
        return False

    def _load_label_map(self):
        """Load labels.json if present; harmless if absent."""
        path = os.path.join(self.model_dir, self._LABELS_FILE)
        if os.path.isfile(path):
            try:
                with open(path, "r", encoding="utf-8") as fh:
                    self.label_map = json.load(fh)
                print(
                    f"[ModelLoader] Loaded label map with "
                    f"{len(self.label_map)} class(es) from '{path}'"
                )
            except Exception as exc:
                print(f"[ModelLoader] Could not read labels.json: {exc}")
                self.label_map = {}
        else:
            self.label_map = {}
            print(
                "[ModelLoader] No labels.json found — "
                "label_map is empty. Predictions will return raw class indices."
            )

    # ── Inference helpers ─────────────────────────────────────────

    def _predict_tf(self, feature_vector) -> dict:
        """Run a TensorFlow/Keras model prediction."""
        arr        = np.array([feature_vector], dtype=np.float32)
        prediction = self.model.predict(arr, verbose=0)
        idx        = int(np.argmax(prediction[0]))
        confidence = float(prediction[0][idx])
        exercise_id = self.label_map.get(str(idx), str(idx))
        return {"exercise_id": exercise_id, "confidence": confidence}

    def _predict_sklearn(self, feature_vector) -> dict:
        """Run a scikit-learn model prediction."""
        prediction  = self.model.predict([feature_vector])
        idx         = int(prediction[0])
        exercise_id = self.label_map.get(str(idx), str(idx))

        if hasattr(self.model, "predict_proba"):
            proba      = self.model.predict_proba([feature_vector])[0]
            confidence = float(max(proba))
        else:
            confidence = 0.80   # fallback when model has no probability output

        return {"exercise_id": exercise_id, "confidence": confidence}
