# Argus AI Server Model Integration Guide

This directory contains the Python AI server for pose estimation and exercise classification. By default, it operates in a rule-based mode, but it is ready to load custom-trained machine learning models.

## How to Add Your Trained ML Model

Follow these steps to plug in your own trained classifier:

### 1. Train Your Model
Your model should accept an input vector of **8 joint angles** in this exact order:
1. `left_elbow`
2. `right_elbow`
3. `left_shoulder`
4. `right_shoulder`
5. `left_hip`
6. `right_hip`
7. `left_knee`
8. `right_knee`

You can use the functions in `feature_extractor.py` to extract features from video frames/landmarks at training time for consistency.

### 2. Supported Formats and Paths
Save your trained model in the `models/` directory using one of the following filenames:

* **TensorFlow / Keras**: `models/exercise_classifier.h5` or `models/exercise_classifier.keras`
* **scikit-learn**: `models/exercise_classifier.pkl` (using `pickle`)

### 3. Add Labels Configuration
Create a `models/labels.json` file to map your model's output index to the exercise ID. For example:
```json
{
  "0": "pushups",
  "1": "squats",
  "2": "jumping_jacks",
  "3": "lunges"
}
```

### 4. Optional Packages
If you use TensorFlow or scikit-learn, install them in your virtual environment:
```bash
pip install tensorflow
# OR
pip install scikit-learn
```

### 5. Verify Model Activation
Restart the server. You can check if the model is active by sending a `GET` request to:
`http://localhost:8000/model-status`

If the model is successfully loaded, the JSON response will show `"is_loaded": true` and name the active framework under `"model_type"`. If loading fails or no model is present, the server automatically falls back to rule-based classification so the app remains fully functional.
