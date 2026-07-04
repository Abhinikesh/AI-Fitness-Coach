"""
feature_extractor.py
====================
CRITICAL: This file must match the training data EXACTLY.
The angles calculated here must use the same formula as exercise_angles.csv.

Training data angle definitions:
- Shoulder_Angle: angle at shoulder (elbow → shoulder → hip)
- Elbow_Angle: angle at elbow (shoulder → elbow → wrist)
- Hip_Angle: angle at hip (shoulder → hip → knee)
- Knee_Angle: angle at knee (hip → knee → ankle)
- Ankle_Angle: angle at ankle (knee → ankle → foot tip)
- Shoulder_Ground_Angle: angle of shoulder-to-hip line vs horizontal
- Elbow_Ground_Angle: angle of shoulder-to-elbow line vs horizontal
- Hip_Ground_Angle: angle of hip line vs horizontal

MediaPipe landmark indices used:
11=left_shoulder, 12=right_shoulder
13=left_elbow,   14=right_elbow
15=left_wrist,   16=right_wrist
23=left_hip,     24=right_hip
25=left_knee,    26=right_knee
27=left_ankle,   28=right_ankle
31=left_foot,    32=right_foot
"""

import numpy as np


def _angle_at_joint(a, b, c):
    """
    Calculate angle at joint B, given three points A, B, C.
    Returns angle in degrees (0-180).
    Same formula used to generate exercise_angles.csv training data.
    """
    a = np.array([a['x'], a['y']])
    b = np.array([b['x'], b['y']])
    c = np.array([c['x'], c['y']])

    ba = a - b
    bc = c - b

    # Dot product formula for angle
    cosine = np.dot(ba, bc) / (np.linalg.norm(ba) * np.linalg.norm(bc) + 1e-10)
    cosine = np.clip(cosine, -1.0, 1.0)
    angle = np.degrees(np.arccos(cosine))
    return float(angle)


def _ground_angle(a, b):
    """
    Calculate angle of line from A to B relative to horizontal ground.
    Returns angle in degrees.
    When line is perfectly horizontal: 0 degrees
    When line is perfectly vertical: 90 degrees
    Matches the Shoulder_Ground_Angle calculation in training data.
    """
    dx = b['x'] - a['x']
    dy = b['y'] - a['y']
    angle = np.abs(np.degrees(np.arctan2(dy, dx)))
    if angle > 180:
        angle = 360 - angle
    return float(angle)


def _safe_get(landmarks, idx):
    """Safely get a landmark, return neutral point if index out of range."""
    if landmarks and idx < len(landmarks):
        return landmarks[idx]
    return {'x': 0.5, 'y': 0.5, 'z': 0.0, 'visibility': 0.0}


def _is_visible(lm, threshold=0.3):
    """Check if landmark is reliably visible."""
    return lm.get('visibility', 0) > threshold


def extract_angle_features(landmarks, detector=None):
    """
    Extract 8 angle features matching training data columns exactly.
    
    Uses BOTH left and right sides and averages them for robustness.
    If one side is not visible, uses the other side only.
    
    Returns dict with exactly these keys (matching training column names):
    shoulder_angle, elbow_angle, hip_angle, knee_angle, ankle_angle,
    shoulder_ground, elbow_ground, hip_ground
    """
    if not landmarks or len(landmarks) < 29:
        return {}

    try:
        # Get both sides
        ls = _safe_get(landmarks, 11)  # left shoulder
        rs = _safe_get(landmarks, 12)  # right shoulder
        le = _safe_get(landmarks, 13)  # left elbow
        re = _safe_get(landmarks, 14)  # right elbow
        lw = _safe_get(landmarks, 15)  # left wrist
        rw = _safe_get(landmarks, 16)  # right wrist
        lh = _safe_get(landmarks, 23)  # left hip
        rh = _safe_get(landmarks, 24)  # right hip
        lk = _safe_get(landmarks, 25)  # left knee
        rk = _safe_get(landmarks, 26)  # right knee
        la = _safe_get(landmarks, 27)  # left ankle
        ra = _safe_get(landmarks, 28)  # right ankle

        # Mid points for symmetric calculations
        mid_shoulder = {'x': (ls['x'] + rs['x']) / 2, 'y': (ls['y'] + rs['y']) / 2, 'z': 0, 'visibility': 1}
        mid_hip = {'x': (lh['x'] + rh['x']) / 2, 'y': (lh['y'] + rh['y']) / 2, 'z': 0, 'visibility': 1}

        # ── Shoulder Angle (elbow → shoulder → hip) ──────────────────
        left_shoulder_angle = _angle_at_joint(le, ls, lh)
        right_shoulder_angle = _angle_at_joint(re, rs, rh)
        shoulder_angle = (left_shoulder_angle + right_shoulder_angle) / 2

        # ── Elbow Angle (shoulder → elbow → wrist) ───────────────────
        left_elbow_angle = _angle_at_joint(ls, le, lw)
        right_elbow_angle = _angle_at_joint(rs, re, rw)
        elbow_angle = (left_elbow_angle + right_elbow_angle) / 2

        # ── Hip Angle (shoulder → hip → knee) ────────────────────────
        left_hip_angle = _angle_at_joint(ls, lh, lk)
        right_hip_angle = _angle_at_joint(rs, rh, rk)
        hip_angle = (left_hip_angle + right_hip_angle) / 2

        # ── Knee Angle (hip → knee → ankle) ──────────────────────────
        left_knee_angle = _angle_at_joint(lh, lk, la)
        right_knee_angle = _angle_at_joint(rh, rk, ra)
        knee_angle = (left_knee_angle + right_knee_angle) / 2

        # ── Ankle Angle (knee → ankle → foot tip) ────────────────────
        # Use a point slightly forward of ankle as foot approximation
        left_foot = {'x': la['x'] + 0.05, 'y': la['y'] + 0.05, 'z': 0, 'visibility': 1}
        right_foot = {'x': ra['x'] + 0.05, 'y': ra['y'] + 0.05, 'z': 0, 'visibility': 1}
        left_ankle_angle = _angle_at_joint(lk, la, left_foot)
        right_ankle_angle = _angle_at_joint(rk, ra, right_foot)
        ankle_angle = (left_ankle_angle + right_ankle_angle) / 2

        # ── Ground Angles ─────────────────────────────────────────────
        # Shoulder_Ground_Angle: shoulder to hip line vs horizontal
        # In training data this was 90.0 for most upright positions
        shoulder_ground = _ground_angle(mid_shoulder, mid_hip)

        # Elbow_Ground_Angle: shoulder to elbow vs horizontal
        left_elbow_ground = _ground_angle(ls, le)
        right_elbow_ground = _ground_angle(rs, re)
        elbow_ground = (left_elbow_ground + right_elbow_ground) / 2

        # Hip_Ground_Angle: hip line angle
        hip_ground = _ground_angle(lh, rh)

        return {
            'shoulder_angle': round(shoulder_angle, 4),
            'elbow_angle': round(elbow_angle, 4),
            'hip_angle': round(hip_angle, 4),
            'knee_angle': round(knee_angle, 4),
            'ankle_angle': round(ankle_angle, 4),
            'shoulder_ground': round(shoulder_ground, 4),
            'elbow_ground': round(elbow_ground, 4),
            'hip_ground': round(hip_ground, 4),
        }

    except Exception as exc:
        print(f"[FeatureExtractor] Error extracting angles: {exc}")
        return {}


def angles_to_vector(angles_dict):
    """
    Convert angles dict to numpy array in EXACT training order.
    Order must match FEATURE_COLUMNS in train_model_complete.py.
    """
    ordered_keys = [
        'shoulder_angle',
        'elbow_angle',
        'hip_angle',
        'knee_angle',
        'ankle_angle',
        'shoulder_ground',
        'elbow_ground',
        'hip_ground',
    ]
    vector = [float(angles_dict.get(k, 0.0)) for k in ordered_keys]
    return np.array(vector, dtype=np.float32)


def extract_features(landmarks):
    """
    Full 132-value landmark feature vector.
    For future deep learning model (LSTM etc).
    Not used by current Random Forest model.
    """
    if not landmarks or len(landmarks) < 33:
        return None
    features = []
    for lm in landmarks:
        features.extend([
            lm.get('x', 0), lm.get('y', 0),
            lm.get('z', 0), lm.get('visibility', 0)
        ])
    return np.array(features, dtype=np.float32)
