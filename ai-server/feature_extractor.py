# ai-server/feature_extractor.py
import numpy as np

def extract_features(landmarks):
    """
    Takes the landmarks list (33 dicts with x, y, z, visibility)
    Returns a flat numpy array suitable for ML model input.
    """
    if not landmarks or len(landmarks) < 33:
        return None

    features = []
    for lm in landmarks:
        features.extend([lm.get('x', 0.0), lm.get('y', 0.0), lm.get('z', 0.0), lm.get('visibility', 0.0)])

    return np.array(features)

def extract_angle_features(landmarks, detector):
    """
    Takes landmarks and a PoseDetector instance (for calculate_angle method).
    Returns a dict of key joint angles — useful for both rule-based AND as engineered features for ML.
    """
    angles = {}
    if not landmarks or len(landmarks) < 33:
        return angles

    # Helper function to safely calculate angle
    def get_safe_angle(idx1, idx2, idx3):
        try:
            return detector.calculate_angle(landmarks[idx1], landmarks[idx2], landmarks[idx3])
        except Exception:
            return 0.0

    angles['left_elbow'] = get_safe_angle(11, 13, 15)
    angles['right_elbow'] = get_safe_angle(12, 14, 16)
    angles['left_shoulder'] = get_safe_angle(13, 11, 23)
    angles['right_shoulder'] = get_safe_angle(14, 12, 24)
    angles['left_hip'] = get_safe_angle(11, 23, 25)
    angles['right_hip'] = get_safe_angle(12, 24, 26)
    angles['left_knee'] = get_safe_angle(23, 25, 27)
    angles['right_knee'] = get_safe_angle(24, 26, 28)

    return angles

def angles_to_vector(angles_dict):
    """
    Converts the angles dict to a fixed-order numpy array for model input.
    Keys order: left_elbow, right_elbow, left_shoulder, right_shoulder, left_hip, right_hip, left_knee, right_knee
    Missing keys default to 0.
    """
    keys = [
        'left_elbow', 'right_elbow',
        'left_shoulder', 'right_shoulder',
        'left_hip', 'right_hip',
        'left_knee', 'right_knee'
    ]
    return np.array([angles_dict.get(k, 0.0) for k in keys])
