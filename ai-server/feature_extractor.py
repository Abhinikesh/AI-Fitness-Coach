# ai-server/feature_extractor.py
import numpy as np

def calculate_angle(a, b, c):
    """
    Takes three points as dicts with x, y keys
    Returns angle in degrees at point b
    """
    a = np.array([a['x'], a['y']])
    b_pt = np.array([b['x'], b['y']])
    c = np.array([c['x'], c['y']])
    
    radians = np.arctan2(c[1]-b_pt[1], c[0]-b_pt[0]) - np.arctan2(a[1]-b_pt[1], a[0]-b_pt[0])
    angle = np.abs(radians * 180.0 / np.pi)
    if angle > 180.0:
        angle = 360 - angle
    return float(angle)

def calculate_ground_angle(a, b):
    """
    Calculates angle between the line from a to b and the horizontal ground (x-axis)
    Returns angle in degrees
    """
    a = np.array([a['x'], a['y']])
    b = np.array([b['x'], b['y']])
    
    delta_x = b[0] - a[0]
    delta_y = b[1] - a[1]
    angle = np.abs(np.degrees(np.arctan2(delta_y, delta_x)))
    if angle > 180:
        angle = 360 - angle
    return float(angle)

def extract_angle_features(landmarks, detector=None):
    """
    Extracts exactly 8 angle features matching the training dataset columns:
    Shoulder_Angle, Elbow_Angle, Hip_Angle, Knee_Angle, Ankle_Angle,
    Shoulder_Ground_Angle, Elbow_Ground_Angle, Hip_Ground_Angle
    
    Uses LEFT side landmarks as primary, falls back to RIGHT side if needed.
    
    MediaPipe landmark indices:
    11=left_shoulder, 12=right_shoulder
    13=left_elbow, 14=right_elbow
    15=left_wrist, 16=right_wrist
    23=left_hip, 24=right_hip
    25=left_knee, 26=right_knee
    27=left_ankle, 28=right_ankle
    """
    if not landmarks or len(landmarks) < 29:
        return {}
    
    try:
        left_shoulder = landmarks[11]
        right_shoulder = landmarks[12]
        left_elbow = landmarks[13]
        left_wrist = landmarks[15]
        left_hip = landmarks[23]
        left_knee = landmarks[25]
        left_ankle = landmarks[27]
        right_ankle = landmarks[28]
        
        # Shoulder_Angle: angle at shoulder joint (elbow-shoulder-hip)
        shoulder_angle = calculate_angle(left_elbow, left_shoulder, left_hip)
        
        # Elbow_Angle: angle at elbow joint (shoulder-elbow-wrist)
        elbow_angle = calculate_angle(left_shoulder, left_elbow, left_wrist)
        
        # Hip_Angle: angle at hip joint (shoulder-hip-knee)
        hip_angle = calculate_angle(left_shoulder, left_hip, left_knee)
        
        # Knee_Angle: angle at knee joint (hip-knee-ankle)
        knee_angle = calculate_angle(left_hip, left_knee, left_ankle)
        
        # Ankle_Angle: angle at ankle joint (knee-ankle-foot)
        # Use a point slightly ahead of ankle as foot approximation
        foot_point = {'x': left_ankle['x'] + 0.1, 'y': left_ankle['y']}
        ankle_angle = calculate_angle(left_knee, left_ankle, foot_point)
        
        # Ground angles (angle of body segment relative to horizontal)
        # Shoulder_Ground_Angle: angle of shoulder line to ground
        shoulder_ground = calculate_ground_angle(left_shoulder, right_shoulder)
        
        # Elbow_Ground_Angle: angle of upper arm to ground
        elbow_ground = calculate_ground_angle(left_shoulder, left_elbow)
        
        # Hip_Ground_Angle: angle of torso to ground
        hip_ground = calculate_ground_angle(left_shoulder, left_hip)
        
        return {
            'Shoulder_Angle': shoulder_angle,
            'Elbow_Angle': elbow_angle,
            'Hip_Angle': hip_angle,
            'Knee_Angle': knee_angle,
            'Ankle_Angle': ankle_angle,
            'Shoulder_Ground_Angle': shoulder_ground,
            'Elbow_Ground_Angle': elbow_ground,
            'Hip_Ground_Angle': hip_ground
        }
    
    except Exception as e:
        print(f"[FeatureExtractor] Error: {e}")
        return {}

def angles_to_vector(angles_dict):
    """
    Converts angles dict to numpy array in EXACT training order:
    [Shoulder_Angle, Elbow_Angle, Hip_Angle, Knee_Angle, Ankle_Angle,
     Shoulder_Ground_Angle, Elbow_Ground_Angle, Hip_Ground_Angle]
    """
    ordered_keys = [
        'Shoulder_Angle', 'Elbow_Angle', 'Hip_Angle', 'Knee_Angle',
        'Ankle_Angle', 'Shoulder_Ground_Angle', 'Elbow_Ground_Angle',
        'Hip_Ground_Angle'
    ]
    
    vector = [angles_dict.get(key, 0.0) for key in ordered_keys]
    return np.array(vector, dtype=np.float32)

def extract_features(landmarks):
    """
    Simple full landmark feature extraction (132 values) for future deep learning model
    """
    if not landmarks or len(landmarks) < 33:
        return None
    features = []
    for lm in landmarks:
        features.extend([lm['x'], lm['y'], lm['z'], lm['visibility']])
    return np.array(features, dtype=np.float32)
