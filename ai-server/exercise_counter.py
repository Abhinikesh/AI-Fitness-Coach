# ai-server/exercise_counter.py
import time
from collections import Counter
import numpy as np
from model_loader import ModelLoader
from feature_extractor import extract_angle_features, angles_to_vector

# MediaPipe landmark indices
NOSE = 0
LEFT_SHOULDER = 11
RIGHT_SHOULDER = 12
LEFT_ELBOW = 13
RIGHT_ELBOW = 14
LEFT_WRIST = 15
RIGHT_WRIST = 16
LEFT_HIP = 23
RIGHT_HIP = 24
LEFT_KNEE = 25
RIGHT_KNEE = 26
LEFT_ANKLE = 27
RIGHT_ANKLE = 28

class ExerciseCounter:
    # ── Anti-false-positive constants ─────────────────────────
    MOVEMENT_THRESHOLD = 0.02   # minimum avg landmark movement across last 10 frames
    MIN_REP_DURATION   = 0.8    # minimum seconds a full rep must take

    def __init__(self, detector):
        self.detector = detector
        self.model_loader = ModelLoader()
        self.rep_counts = {}
        self.current_exercise = None
        self.stage = None
        self.last_rep_time = time.time()
        self.stage_change_time = time.time()  # tracks when stage last changed to 'down'
        self.frame_buffer = []        # last 10 frames of landmarks for movement detection
        self.confidence_history = []  # last 10 confidence scores for smoothing
        self.exercise_history = []    # last 10 predicted exercises for smoothing
        self.current_exercise_for_stage = None  # tracks which exercise owns current stage
        self.wrist_history = []  # stores last 20 wrist positions
        self.WRIST_HISTORY_SIZE = 20
        self.jump_rope_peak_detected = False
        self.last_jump_rope_count_time = time.time()
        self.MIN_JUMP_ROPE_INTERVAL = 0.3  # max 3 jumps per second
        self.last_landmarks = []
        # ── Timer exercise configuration ───────────────────────
        self.TIMER_EXERCISES = ['plank', 'side_plank', 'wall_sit']
        self.TIMER_AND_COUNT_EXERCISES = ['jump_rope']
        self.exercise_timers = {}

    def process_frame(self, landmarks, frame_count):
        self.last_landmarks = landmarks
        if not landmarks:
            return self._empty_result()

        self.frame_buffer.append(landmarks)
        if len(self.frame_buffer) > 10:   # keep last 10 frames only
            self.frame_buffer.pop(0)

        angles = extract_angle_features(landmarks, self.detector)

        detected_exercise = None
        confidence = 0.0

        if self.model_loader.is_loaded:
            feature_vector = angles_to_vector(angles)
            result = self.model_loader.predict(feature_vector)
            if result and result['confidence'] > 0.45:
                pred_exercise = result['exercise_id']
                raw_confidence = result['confidence']

                # If model is very confident about a NEW exercise, clear stale history
                if raw_confidence > 0.70:
                    current_majority = Counter(self.exercise_history).most_common(1)[0][0] if self.exercise_history else None
                    if current_majority != pred_exercise:
                        self.exercise_history.clear()

                # Apply sanity checks to filter out false positives
                is_valid = True
                try:
                    ls = landmarks[LEFT_SHOULDER]
                    rs = landmarks[RIGHT_SHOULDER]
                    lh = landmarks[LEFT_HIP]
                    rh = landmarks[RIGHT_HIP]
                    shoulder_y = (ls["y"] + rs["y"]) / 2
                    hip_y = (lh["y"] + rh["y"]) / 2

                    if pred_exercise in ("pushups", "plank"):
                        # Pushups and Planks must have horizontal torso orientation
                        if abs(shoulder_y - hip_y) > 0.25:
                            is_valid = False
                    elif pred_exercise in ("squats", "jumping_jacks", "pullups", "bicep_curls", "shoulder_press", "jump_rope"):
                        # Squats, jacks, pullups, curls, press, and jump rope must be vertical torso orientation
                        if abs(shoulder_y - hip_y) < 0.18:
                            is_valid = False
                except (IndexError, KeyError):
                    pass

                if is_valid:
                    detected_exercise = pred_exercise
                    confidence = raw_confidence

        if not detected_exercise:
            detected_exercise = self.detect_exercise_rules(landmarks)
            confidence = 0.65  # rules-based matches are specific, use 0.65 so they bypass time-based guards

        # Smooth confidence
        self.confidence_history.append(confidence)
        if len(self.confidence_history) > 10:
            self.confidence_history.pop(0)
        smoothed_confidence = sum(self.confidence_history) / len(self.confidence_history)

        # Smooth exercise prediction using a majority vote over the last 10 frames
        self.exercise_history.append(detected_exercise)
        if len(self.exercise_history) > 10:
            self.exercise_history.pop(0)
            
        counts = Counter(self.exercise_history)
        majority_exercise, majority_count = counts.most_common(1)[0]
        
        if majority_count >= 3:
            smoothed_exercise = majority_exercise
        else:
            smoothed_exercise = self.current_exercise

        if smoothed_exercise != self.current_exercise:
            self.stage = None
            self.current_exercise = smoothed_exercise

        if self.current_exercise:

            # ── Movement threshold guard ───────────────────────
            if len(self.frame_buffer) >= 2:
                key_indices = [11, 12, 23, 24, 25, 26, 15, 16]
                old_frame = self.frame_buffer[0]
                new_frame = self.frame_buffer[-1]
                total_movement = 0.0
                count = 0
                for idx in key_indices:
                    try:
                        dx = new_frame[idx]["x"] - old_frame[idx]["x"]
                        dy = new_frame[idx]["y"] - old_frame[idx]["y"]
                        total_movement += (dx**2 + dy**2) ** 0.5
                        count += 1
                    except (IndexError, KeyError):
                        pass
                avg_movement = total_movement / count if count > 0 else 0.0
            else:
                avg_movement = 1.0

            is_moving = avg_movement >= self.MOVEMENT_THRESHOLD

            # ── Timer exercises branch ─────────────────────────
            all_timer_exercises = self.TIMER_EXERCISES + self.TIMER_AND_COUNT_EXERCISES
            if self.current_exercise in all_timer_exercises:
                timer_seconds, is_running, feedback = self._handle_timer_exercise(
                    self.current_exercise, is_moving
                )
                result = {
                    "exercise": self.current_exercise,
                    "reps": timer_seconds,
                    "isTimerExercise": True,
                    "isTimerRunning": is_running,
                    "feedback": feedback,
                    "is_correct": is_running,
                    "confidence": round(smoothed_confidence, 2),
                    "usingTrainedModel": self.model_loader.is_loaded,
                    "angles": angles,
                    "isPersonActive": is_moving,
                }
                if self.current_exercise in self.TIMER_AND_COUNT_EXERCISES:
                    jump_reps, _, jump_feedback = self._count_jump_rope(
                        landmarks, smoothed_confidence
                    )
                    result["jumpCount"] = jump_reps
                    if not is_running:
                        result["feedback"] = jump_feedback
                return result

            # ── Regular rep-count exercises ────────────────────
            if not is_moving:
                reps = self.rep_counts.get(self.current_exercise, 0)
                is_correct, feedback = True, "Move into position"
            else:
                reps, is_correct, feedback = self._count_reps(
                    landmarks, smoothed_exercise, angles, confidence
                )
        else:
            reps, is_correct, feedback = 0, False, "No exercise detected"

        return {
            "exercise": self.current_exercise,
            "reps": self.rep_counts.get(self.current_exercise, 0) if self.current_exercise else 0,
            "isTimerExercise": False,
            "feedback": feedback,
            "is_correct": is_correct,
            "confidence": round(smoothed_confidence, 2),
            "usingTrainedModel": self.model_loader.is_loaded,
            "angles": angles
        }

    def _empty_result(self):
        return {
            "exercise": None,
            "reps": 0,
            "feedback": "Stand in front of camera",
            "is_correct": False,
            "confidence": 0.0,
            "usingTrainedModel": self.model_loader.is_loaded,
            "angles": {}
        }

    def detect_exercise_rules(self, landmarks):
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
            hip_y = (lh["y"] + rh["y"]) / 2
            knee_y = (lk["y"] + rk["y"]) / 2
            wrist_spread = abs(lw["x"] - rw["x"])
            shoulder_spread = abs(ls["x"] - rs["x"])

            # Rule 1 — PUSH-UPS
            if abs(shoulder_y - hip_y) < 0.22:
                return "pushups"

            # Rule 2 — SQUATS
            if knee_y > 0.70 and hip_y > 0.55:
                return "squats"

            # Rule 3 — JUMPING JACKS
            if shoulder_spread > 0 and wrist_spread > shoulder_spread * 2.2:
                return "jumping_jacks"

            # Rule 4 — HIGH KNEES
            if lk["y"] < hip_y - 0.10 or rk["y"] < hip_y - 0.10:
                return "high_knees"

            return None
        except (IndexError, KeyError):
            return None

    def _count_reps(self, landmarks, exercise, angles, confidence=0.0):
        if exercise not in self.rep_counts:
            self.rep_counts[exercise] = 0

        try:
            if exercise == "squats":
                return self._count_squats(landmarks, angles, confidence)
            elif exercise == "pushups":
                return self._count_pushups(landmarks, angles)
            elif exercise == "pullups":
                return self._count_pullups(landmarks, angles)
            elif exercise == "bicep_curls":
                return self._count_bicep_curls(landmarks, angles)
            elif exercise == "shoulder_press":
                return self._count_shoulder_press(landmarks, angles)
            elif exercise == "jump_rope":
                return self._count_jump_rope(landmarks, confidence)
            elif exercise in ("jumping_jacks", "high_knees", "russian_twists", "plank"):
                return self._count_time_based(exercise, confidence)
            else:
                return self.rep_counts[exercise], True, "Good form"
        except Exception as exc:
            print(f"[ExerciseCounter._count_reps] {exc}")
            return self.rep_counts.get(exercise, 0), False, "Processing..."

    def _count_squats(self, landmarks, angles, confidence=0.0):
        exercise = "squats"
        if exercise != self.current_exercise_for_stage:
            self.stage = None
            self.current_exercise_for_stage = exercise

        # Prevent squats from counting when person is horizontal (pushup position)
        shoulder_g = angles.get('shoulder_ground', 90)
        if shoulder_g < 45:
            return self.rep_counts.get(exercise, 0), False, "Not a squat position"

        angle = angles.get("knee_angle", 180.0)
        now = time.time()

        if angle < 100 and self.stage != "down":
            self.stage = "down"
            self.stage_change_time = now  # record when we went down

        if angle > 160 and self.stage == "down":
            rep_duration = now - self.stage_change_time
            if rep_duration >= self.MIN_REP_DURATION:
                self.stage = "up"
                self.last_rep_time = now
                self.rep_counts[exercise] += 1
                return self.rep_counts[exercise], True, "Good squat! Keep going"
            else:
                # Too fast — reject rep, stay in down stage
                return self.rep_counts[exercise], False, "Slower — full range of motion"

        if self.stage == "down":
            if angle <= 90:
                feedback = "Good depth!"
                is_correct = True
            else:
                feedback = "Go a bit lower"
                is_correct = False
        else:
            feedback = "Bend your knees to squat"
            is_correct = True

        return self.rep_counts[exercise], is_correct, feedback

    def _count_pushups(self, landmarks, angles):
        exercise = "pushups"
        if exercise != self.current_exercise_for_stage:
            self.stage = None
            self.current_exercise_for_stage = exercise

        angle = angles.get("elbow_angle", 180.0)
        now = time.time()

        if angle < 90 and self.stage != "down":
            self.stage = "down"
            self.stage_change_time = now  # record when we went down

        if angle > 160 and self.stage == "down":
            rep_duration = now - self.stage_change_time
            if rep_duration >= self.MIN_REP_DURATION:
                self.stage = "up"
                self.last_rep_time = now
                self.rep_counts[exercise] += 1
                return self.rep_counts[exercise], True, "Great push-up!"
            else:
                # Too fast — reject rep
                return self.rep_counts[exercise], False, "Slower — control the movement"

        if self.stage == "down":
            feedback = "Push up!"
        else:
            feedback = "Lower your chest"

        return self.rep_counts[exercise], True, feedback

    def _count_pullups(self, landmarks, angles):
        exercise = "pullups"
        if exercise != self.current_exercise_for_stage:
            self.stage = None
            self.current_exercise_for_stage = exercise

        angle = angles.get("elbow_angle", 180.0)
        now = time.time()

        if angle > 150 and self.stage != "down":
            self.stage = "down"
            self.stage_change_time = now

        if angle < 100 and self.stage == "down":
            rep_duration = now - self.stage_change_time
            if rep_duration >= self.MIN_REP_DURATION:
                self.stage = "up"
                self.last_rep_time = now
                self.rep_counts[exercise] += 1
                return self.rep_counts[exercise], True, "Great pull-up!"
            else:
                return self.rep_counts[exercise], False, "Slower — control the movement"

        if self.stage == "down":
            feedback = "Pull yourself up!"
        else:
            feedback = "Lower your body slowly"

        return self.rep_counts[exercise], True, feedback

    def _count_bicep_curls(self, landmarks, angles):
        exercise = "bicep_curls"
        if exercise != self.current_exercise_for_stage:
            self.stage = None
            self.current_exercise_for_stage = exercise

        angle = angles.get("elbow_angle", 180.0)
        now = time.time()

        if angle < 75 and self.stage != "down":
            self.stage = "down"
            self.stage_change_time = now

        if angle > 140 and self.stage == "down":
            rep_duration = now - self.stage_change_time
            if rep_duration >= self.MIN_REP_DURATION:
                self.stage = "up"
                self.last_rep_time = now
                self.rep_counts[exercise] += 1
                return self.rep_counts[exercise], True, "Good curl!"
            else:
                return self.rep_counts[exercise], False, "Slower — control the movement"

        if self.stage == "down":
            feedback = "Straighten your arms"
        else:
            feedback = "Curl the weight up"

        return self.rep_counts[exercise], True, feedback

    def _count_shoulder_press(self, landmarks, angles):
        exercise = "shoulder_press"
        if exercise != self.current_exercise_for_stage:
            self.stage = None
            self.current_exercise_for_stage = exercise

        angle = angles.get("elbow_angle", 180.0)
        now = time.time()

        if angle < 85 and self.stage != "down":
            self.stage = "down"
            self.stage_change_time = now

        if angle > 150 and self.stage == "down":
            rep_duration = now - self.stage_change_time
            if rep_duration >= self.MIN_REP_DURATION:
                self.stage = "up"
                self.last_rep_time = now
                self.rep_counts[exercise] += 1
                return self.rep_counts[exercise], True, "Great press!"
            else:
                return self.rep_counts[exercise], False, "Slower — control the movement"

        if self.stage == "down":
            feedback = "Press overhead!"
        else:
            feedback = "Lower weights to shoulders"

        return self.rep_counts[exercise], True, feedback

    def _count_time_based(self, exercise, confidence=0.0):
        # Don't count time-based reps if confidence is too low
        if exercise in ("jumping_jacks", "high_knees") and confidence < 0.60:
            return self.rep_counts.get(exercise, 0), False, "Keep moving"
        if exercise == "russian_twists" and confidence < 0.55:
            return self.rep_counts.get(exercise, 0), False, "Keep moving"
        if exercise == "plank" and confidence < 0.50:
            return self.rep_counts.get(exercise, 0), False, "Hold the plank"

        now = time.time()
        # Responsive timing check: 1.5s for dynamic, 2.0s for plank hold reps
        interval = 2.0 if exercise == "plank" else 1.5
        if now - self.last_rep_time > interval:
            self.rep_counts[exercise] += 1
            self.last_rep_time = now
            feedback = "Keep holding!" if exercise == "plank" else "Keep it up!"
            return self.rep_counts[exercise], True, feedback

        feedback = "Hold steady!" if exercise == "plank" else "Good rhythm!"
        return self.rep_counts[exercise], True, feedback

    def _count_jump_rope(self, landmarks, confidence):
        if confidence < 0.55:
            return self.rep_counts.get('jump_rope', 0), False, "Keep jumping"

        if not landmarks or len(landmarks) < 17:
            return self.rep_counts.get('jump_rope', 0), False, "Stand in frame"

        if 'jump_rope' not in self.rep_counts:
            self.rep_counts['jump_rope'] = 0

        # Get wrist positions
        left_wrist = landmarks[15]
        right_wrist = landmarks[16]
        left_shoulder = landmarks[11]
        right_shoulder = landmarks[12]

        # Calculate wrist height relative to shoulder
        # When jumping rope wrists rotate — they go above and below shoulder level
        avg_wrist_y = (left_wrist['y'] + right_wrist['y']) / 2
        avg_shoulder_y = (left_shoulder['y'] + right_shoulder['y']) / 2

        # Wrist position relative to shoulder (negative = above shoulder)
        wrist_relative = avg_wrist_y - avg_shoulder_y

        # Store wrist position history
        self.wrist_history.append(wrist_relative)
        if len(self.wrist_history) > self.WRIST_HISTORY_SIZE:
            self.wrist_history.pop(0)

        if len(self.wrist_history) < 10:
            return self.rep_counts['jump_rope'], False, "Keep jumping..."

        # Detect wrist cycle using peak detection
        # When wrists are at lowest point (highest y value) = one rotation complete
        recent = self.wrist_history[-5:]
        older = self.wrist_history[-10:-5]

        recent_avg = sum(recent) / len(recent)
        older_avg = sum(older) / len(older)

        now = time.time()
        too_soon = (now - self.last_jump_rope_count_time) < self.MIN_JUMP_ROPE_INTERVAL

        # Count when wrist goes from high to low position (one rotation)
        # wrist_relative increases (wrists moving down) = rope going over
        if older_avg < recent_avg and not too_soon:
            # Wrists moved downward — one rope rotation completed
            wrist_movement = abs(recent_avg - older_avg)

            if wrist_movement > 0.02:  # minimum movement threshold
                self.rep_counts['jump_rope'] += 1
                self.last_jump_rope_count_time = now
                return self.rep_counts['jump_rope'], True, "Keep it up!"

        # Estimate feedback based on wrist movement speed
        if len(self.wrist_history) >= 10:
            total_movement = sum(abs(self.wrist_history[i] - self.wrist_history[i-1]) 
                                for i in range(1, len(self.wrist_history)))
            if total_movement < 0.05:
                return self.rep_counts['jump_rope'], False, "Move your wrists faster"

        return self.rep_counts['jump_rope'], True, "Good rhythm!"

    def _get_or_create_timer(self, exercise):
        if exercise not in self.exercise_timers:
            self.exercise_timers[exercise] = {
                'start_time': None,
                'total_seconds': 0.0,
                'is_running': False
            }
        return self.exercise_timers[exercise]

    def _handle_timer_exercise(self, exercise, is_moving):
        timer = self._get_or_create_timer(exercise)
        now = time.time()

        if is_moving and not timer['is_running']:
            timer['start_time'] = now
            timer['is_running'] = True
            feedback = "Timer started — hold strong!"

        elif is_moving and timer['is_running']:
            elapsed = now - timer['start_time']
            timer['total_seconds'] += elapsed
            timer['start_time'] = now
            total = int(timer['total_seconds'])
            minutes = total // 60
            seconds = total % 60

            if exercise == 'plank':
                if total < 20:
                    feedback = "Hold it! Keep your core tight"
                elif total < 45:
                    feedback = "Great plank! Stay strong"
                elif total < 90:
                    feedback = "Excellent hold! You are doing amazing"
                else:
                    feedback = f"Incredible! {minutes} minute {seconds} second plank!"
            else:
                feedback = f"Keep going! {minutes}:{str(seconds).zfill(2)}"

        elif not is_moving and timer['is_running']:
            elapsed = now - timer['start_time']
            timer['total_seconds'] += elapsed
            timer['is_running'] = False
            feedback = "Paused — get back in position"

        else:
            feedback = "Get into position to start timer"

        return int(timer['total_seconds']), timer['is_running'], feedback

    def get_all_counts(self):
        return self.rep_counts.copy()

    def reset(self):
        self.rep_counts = {}
        self.current_exercise = None
        self.stage = None
        self.frame_buffer = []
        self.confidence_history = []
        self.exercise_history = []
        self.current_exercise_for_stage = None
        self.last_rep_time = time.time()
        self.stage_change_time = time.time()
        self.wrist_history = []
        self.jump_rope_peak_detected = False
        self.exercise_timers = {}
