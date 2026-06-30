# ai-server/exercise_counter.py
# ============================================================
#  Rule-based exercise detection + rep counting
#  Real ML model will replace detect_exercise_rules() in Part 6+
# ============================================================

import time
import numpy as np

# ── MediaPipe landmark indices ────────────────────────────────
NOSE            = 0
LEFT_SHOULDER   = 11
RIGHT_SHOULDER  = 12
LEFT_ELBOW      = 13
RIGHT_ELBOW     = 14
LEFT_WRIST      = 15
RIGHT_WRIST     = 16
LEFT_HIP        = 23
RIGHT_HIP       = 24
LEFT_KNEE       = 25
RIGHT_KNEE      = 26
LEFT_ANKLE      = 27
RIGHT_ANKLE     = 28


class ExerciseCounter:
    """
    Counts repetitions for detected exercises.

    Phase 1 (Parts 5-6): rule-based detection + angle-threshold rep counting.
    Phase 2 (Part 6+):   ML model replaces detect_exercise_rules().
    """

    def __init__(self):
        self.rep_counts      : dict  = {}          # {exercise_id: int}
        self.current_exercise: str | None = None
        self.stage           : str | None = None   # "up" / "down"
        self.last_rep_time   : float = time.time()
        self.idle_start      : float = time.time()
        self.frame_buffer    : list  = []           # last 30 frames of landmarks
        self.detector_angles : dict  = {}           # latest computed angles

    # ── Main entry point ─────────────────────────────────────
    def process_frame(self, landmarks: list, frame_count: int) -> dict:
        """
        Process one frame's worth of landmarks and return a result dict.
        """
        if not landmarks:
            return self._default_result()

        # Keep a rolling 30-frame buffer
        self.frame_buffer.append(landmarks)
        if len(self.frame_buffer) > 30:
            self.frame_buffer.pop(0)

        detected = self.detect_exercise_rules(landmarks)

        if detected:
            if detected != self.current_exercise:
                # New exercise detected — reset stage tracking
                self.stage            = None
                self.current_exercise = detected

            reps, is_correct, feedback = self.count_reps(landmarks, detected)
        else:
            is_correct = False
            feedback   = "No exercise detected"

        return {
            "exercise":   self.current_exercise,
            "reps":       self.rep_counts.get(self.current_exercise, 0) if self.current_exercise else 0,
            "feedback":   feedback,
            "is_correct": is_correct,
            "confidence": 0.75 if detected else 0.0,
        }

    # ── Rule-based exercise detection ─────────────────────────
    def detect_exercise_rules(self, landmarks: list) -> str | None:
        """
        Classify the current exercise using simple geometric rules.
        Placeholder — real model replaces this in Part 6.
        """
        try:
            ls = landmarks[LEFT_SHOULDER]
            rs = landmarks[RIGHT_SHOULDER]
            lh = landmarks[LEFT_HIP]
            rh = landmarks[RIGHT_HIP]
            lk = landmarks[LEFT_KNEE]
            rk = landmarks[RIGHT_KNEE]
            lw = landmarks[LEFT_WRIST]
            rw = landmarks[RIGHT_WRIST]

            shoulder_y = (ls["y"] + rs["y"]) / 2
            hip_y      = (lh["y"] + rh["y"]) / 2
            knee_y     = (lk["y"] + rk["y"]) / 2
            wrist_spread    = abs(lw["x"] - rw["x"])
            shoulder_spread = abs(ls["x"] - rs["x"])

            # Rule 1 — PUSH-UPS: body roughly horizontal near mid-screen
            if abs(shoulder_y - hip_y) < 0.15 and shoulder_y > 0.4:
                return "pushups"

            # Rule 2 — SQUATS: knees and hips clearly bent / low in frame
            if knee_y > 0.70 and hip_y > 0.55:
                return "squats"

            # Rule 3 — JUMPING JACKS: wrists much wider than shoulders
            if shoulder_spread > 0 and wrist_spread > shoulder_spread * 2.2:
                return "jumping_jacks"

            # Rule 4 — HIGH KNEES: one knee raised above hip line
            if lk["y"] < hip_y - 0.10 or rk["y"] < hip_y - 0.10:
                return "high_knees"

            # Default standing exercise
            return "squats"

        except (IndexError, KeyError):
            return None

    # ── Rep counting ─────────────────────────────────────────
    def count_reps(self, landmarks: list, exercise: str):
        """
        Count reps using angle thresholds + up/down stage tracking.
        Returns (reps, is_correct, feedback).
        """
        if exercise not in self.rep_counts:
            self.rep_counts[exercise] = 0

        try:
            if exercise == "squats":
                return self._count_squats(landmarks)

            elif exercise == "pushups":
                return self._count_pushups(landmarks)

            elif exercise in ("jumping_jacks", "high_knees"):
                return self._count_time_based(exercise)

            else:
                return self.rep_counts[exercise], True, "Good form"

        except Exception as exc:
            print(f"[ExerciseCounter.count_reps] {exc}")
            return self.rep_counts.get(exercise, 0), False, "Processing..."

    # ── Squats ────────────────────────────────────────────────
    def _count_squats(self, landmarks: list):
        exercise = "squats"
        if exercise not in self.rep_counts:
            self.rep_counts[exercise] = 0

        hip   = landmarks[LEFT_HIP]
        knee  = landmarks[LEFT_KNEE]
        ankle = landmarks[LEFT_ANKLE]
        angle = self._calculate_angle(hip, knee, ankle)
        self.detector_angles["squat_knee"] = angle

        if angle < 100 and self.stage != "down":
            self.stage = "down"

        if angle > 160 and self.stage == "down":
            self.stage = "up"
            self.rep_counts[exercise] += 1
            return self.rep_counts[exercise], True, "Good squat! Keep going"

        if self.stage == "down":
            feedback = "Good depth!" if angle <= 90 else "Go a bit lower"
        else:
            feedback = "Bend your knees to squat"

        return self.rep_counts[exercise], True, feedback

    # ── Push-Ups ──────────────────────────────────────────────
    def _count_pushups(self, landmarks: list):
        exercise = "pushups"
        if exercise not in self.rep_counts:
            self.rep_counts[exercise] = 0

        shoulder = landmarks[LEFT_SHOULDER]
        elbow    = landmarks[LEFT_ELBOW]
        wrist    = landmarks[LEFT_WRIST]
        angle    = self._calculate_angle(shoulder, elbow, wrist)
        self.detector_angles["pushup_elbow"] = angle

        if angle < 90 and self.stage != "down":
            self.stage = "down"

        if angle > 160 and self.stage == "down":
            self.stage = "up"
            self.rep_counts[exercise] += 1
            return self.rep_counts[exercise], True, "Great push-up!"

        if self.stage == "down":
            feedback = "Push up!"
        else:
            feedback = "Lower your chest"

        return self.rep_counts[exercise], True, feedback

    # ── Time-based (jumping jacks, high knees) ────────────────
    def _count_time_based(self, exercise: str):
        if exercise not in self.rep_counts:
            self.rep_counts[exercise] = 0

        now = time.time()
        if now - self.last_rep_time > 1.5:
            self.rep_counts[exercise] += 1
            self.last_rep_time         = now
            return self.rep_counts[exercise], True, "Keep it up!"

        return self.rep_counts[exercise], True, "Good rhythm!"

    # ── Helpers ───────────────────────────────────────────────
    def _calculate_angle(self, a: dict, b: dict, c: dict) -> float:
        """
        Interior angle in degrees at joint B (A → B → C).
        Each arg is a landmark dict with 'x', 'y' keys.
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

    def _default_result(self) -> dict:
        return {
            "exercise":   None,
            "reps":       0,
            "feedback":   "Stand in front of camera",
            "is_correct": False,
            "confidence": 0.0,
        }

    # ── Session management ────────────────────────────────────
    def get_all_counts(self) -> dict:
        return self.rep_counts.copy()

    def reset(self):
        self.rep_counts       = {}
        self.current_exercise = None
        self.stage            = None
        self.frame_buffer     = []
        self.detector_angles  = {}
        self.last_rep_time    = time.time()
        self.idle_start       = time.time()
