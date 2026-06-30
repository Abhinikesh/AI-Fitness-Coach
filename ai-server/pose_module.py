# ai-server/pose_module.py
# ============================================================
#  MediaPipe Pose detection wrapper
# ============================================================

import cv2
import mediapipe as mp
import numpy as np


class PoseDetector:
    """
    Wrapper around MediaPipe Pose for real-time landmark detection.
    """

    def __init__(
        self,
        static_image_mode: bool = False,
        model_complexity: int = 1,
        smooth_landmarks: bool = True,
        enable_segmentation: bool = False,
        smooth_segmentation: bool = True,
        min_detection_confidence: float = 0.6,
        min_tracking_confidence: float = 0.5,
    ):
        self.mp_pose    = mp.solutions.pose
        self.mp_drawing = mp.solutions.drawing_utils

        self.pose = self.mp_pose.Pose(
            static_image_mode        = static_image_mode,
            model_complexity         = model_complexity,
            smooth_landmarks         = smooth_landmarks,
            enable_segmentation      = enable_segmentation,
            smooth_segmentation      = smooth_segmentation,
            min_detection_confidence = min_detection_confidence,
            min_tracking_confidence  = min_tracking_confidence,
        )
        self.POSE_CONNECTIONS = self.mp_pose.POSE_CONNECTIONS

    # ── Main detection ────────────────────────────────────────
    def find_pose(self, frame: np.ndarray):
        """
        Run pose detection on a BGR frame.

        Returns:
            landmarks      — list of 33 dicts {x, y, z, visibility}
                             (normalised 0–1 coords) or [] if none found
            annotated_frame — copy of the input frame (drawing handled
                              in React canvas, not here)
        """
        try:
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results   = self.pose.process(rgb_frame)

            landmarks      = []
            annotated_frame = frame.copy()

            if results.pose_landmarks:
                for lm in results.pose_landmarks.landmark:
                    landmarks.append({
                        "x":          float(lm.x),
                        "y":          float(lm.y),
                        "z":          float(lm.z),
                        "visibility": float(lm.visibility),
                    })

            return landmarks, annotated_frame

        except Exception as exc:
            print(f"[PoseDetector.find_pose] Error: {exc}")
            return [], frame.copy()

    # ── Angle calculation ─────────────────────────────────────
    def calculate_angle(self, a: dict, b: dict, c: dict) -> float:
        """
        Calculate the interior angle (in degrees) at joint B,
        formed by the A → B → C arm.

        Each argument is a landmark dict with 'x' and 'y' keys.
        Returns a value in the range [0, 180].
        """
        a_pt = np.array([a["x"], a["y"]])
        b_pt = np.array([b["x"], b["y"]])
        c_pt = np.array([c["x"], c["y"]])

        radians = (
            np.arctan2(c_pt[1] - b_pt[1], c_pt[0] - b_pt[0])
            - np.arctan2(a_pt[1] - b_pt[1], a_pt[0] - b_pt[0])
        )
        angle = np.abs(radians * 180.0 / np.pi)
        if angle > 180.0:
            angle = 360.0 - angle
        return float(angle)

    # ── Safe landmark getter ──────────────────────────────────
    def get_landmark(self, landmarks: list, index: int) -> dict:
        """Return landmarks[index] or a zero-filled fallback."""
        if 0 <= index < len(landmarks):
            return landmarks[index]
        return {"x": 0.0, "y": 0.0, "z": 0.0, "visibility": 0.0}

    # ── Visibility check ──────────────────────────────────────
    def is_visible(self, landmark: dict, threshold: float = 0.5) -> bool:
        """Return True if landmark's visibility score exceeds threshold."""
        return landmark.get("visibility", 0.0) > threshold
