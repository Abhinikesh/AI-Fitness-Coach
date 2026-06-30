# recommender.py
# ============================================================
#  Placeholder — Exercise recommendation logic
#  Will be implemented in Part 9+
# ============================================================

import random
from typing import Optional


class ExerciseRecommender:
    """
    Recommends exercises when the user is idle for 20–30 seconds.
    Full implementation will follow in a later part.
    """

    # All supported exercise IDs (mirrors the list in main.py)
    ALL_EXERCISES = [
        "pushups", "squats", "jumping_jacks", "lunges", "burpees",
        "mountain_climbers", "plank", "sit_ups", "crunches", "leg_raises",
        "tricep_dips", "bicep_curls", "shoulder_press", "lateral_raises",
        "front_raises", "high_knees", "butt_kicks", "jump_rope", "box_jumps",
        "step_ups", "wall_sit", "glute_bridges", "donkey_kicks", "fire_hydrants",
        "superman", "bird_dog", "side_plank", "russian_twists", "bicycle_crunches",
        "flutter_kicks", "twisters", "dumbbell_rows",
    ]

    def __init__(self, idle_threshold_seconds: float = 25.0):
        self.idle_threshold = idle_threshold_seconds
        self.last_activity_time: Optional[float] = None
        self.session_history: list[str] = []

    def record_activity(self, timestamp: float) -> None:
        """Call this whenever the user completes a rep."""
        self.last_activity_time = timestamp

    def is_idle(self, current_time: float) -> bool:
        """Return True when the user has been idle longer than the threshold."""
        if self.last_activity_time is None:
            return False
        return (current_time - self.last_activity_time) >= self.idle_threshold

    def recommend(self, exclude: Optional[list[str]] = None) -> str:
        """
        Return the ID of a recommended exercise.
        Excludes already-done exercises when possible.
        """
        # TODO: smarter ML-based recommendation in Part 9
        pool = [e for e in self.ALL_EXERCISES if e not in (exclude or [])]
        if not pool:
            pool = self.ALL_EXERCISES
        return random.choice(pool)
