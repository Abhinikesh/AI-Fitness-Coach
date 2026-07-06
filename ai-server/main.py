# ai-server/main.py
import asyncio
import base64
import json
import os
import time
import logging

import cv2
import numpy as np
from dotenv import load_dotenv
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from pose_module import PoseDetector
from exercise_counter import ExerciseCounter
from model_loader import ModelLoader

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load env variables
load_dotenv()

HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

# FastAPI app
app = FastAPI(
    title="Argus AI Server",
    description="Real-time pose detection and exercise counting via WebSocket.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# App-level model loader
model_loader = ModelLoader()

# Exercise catalogue
EXERCISES = [
    {"id": "pushups", "name": "Push Ups", "muscleGroup": "chest", "difficulty": "beginner", "description": "Classic upper-body exercise targeting chest, triceps, and shoulders."},
    {"id": "squats", "name": "Squats", "muscleGroup": "legs", "difficulty": "beginner", "description": "Fundamental lower-body compound movement for quads, hamstrings, and glutes."},
    {"id": "jumping_jacks", "name": "Jumping Jacks", "muscleGroup": "full_body", "difficulty": "beginner", "description": "Full-body cardio exercise that elevates heart rate and warms up the body."},
    {"id": "lunges", "name": "Lunges", "muscleGroup": "legs", "difficulty": "beginner", "description": "Unilateral lower-body exercise improving balance and leg strength."},
    {"id": "burpees", "name": "Burpees", "muscleGroup": "full_body", "difficulty": "advanced", "description": "High-intensity full-body exercise combining a squat, push-up, and jump."},
    {"id": "mountain_climbers", "name": "Mountain Climbers", "muscleGroup": "full_body", "difficulty": "intermediate", "description": "Dynamic core and cardio exercise performed in a plank position."},
    {"id": "plank", "name": "Plank", "muscleGroup": "core", "difficulty": "beginner", "description": "Isometric core strengthening exercise held in a push-up position."},
    {"id": "sit_ups", "name": "Sit Ups", "muscleGroup": "core", "difficulty": "beginner", "description": "Classic abdominal exercise that works the entire core muscle group."},
    {"id": "crunches", "name": "Crunches", "muscleGroup": "core", "difficulty": "beginner", "description": "Isolation exercise targeting the rectus abdominis with controlled motion."},
    {"id": "leg_raises", "name": "Leg Raises", "muscleGroup": "core", "difficulty": "intermediate", "description": "Lower-abdominal exercise performed lying flat, raising legs to 90 degrees."},
    {"id": "tricep_dips", "name": "Tricep Dips", "muscleGroup": "arms", "difficulty": "beginner", "description": "Bodyweight exercise using a chair or bench to isolate the triceps."},
    {"id": "bicep_curls", "name": "Bicep Curls", "muscleGroup": "arms", "difficulty": "beginner", "description": "Dumbbell isolation exercise targeting the biceps brachii."},
    {"id": "shoulder_press", "name": "Shoulder Press", "muscleGroup": "shoulders", "difficulty": "intermediate", "description": "Overhead pressing movement that builds shoulder and tricep strength."},
    {"id": "lateral_raises", "name": "Lateral Raises", "muscleGroup": "shoulders", "difficulty": "beginner", "description": "Isolation exercise for the lateral deltoid using light dumbbells."},
    {"id": "front_raises", "name": "Front Raises", "muscleGroup": "shoulders", "difficulty": "beginner", "description": "Isolation exercise targeting the anterior deltoid, raised to shoulder height."},
    {"id": "high_knees", "name": "High Knees", "muscleGroup": "full_body", "difficulty": "beginner", "description": "Running in place with knees lifted high — excellent cardio warm-up."},
    {"id": "butt_kicks", "name": "Butt Kicks", "muscleGroup": "legs", "difficulty": "beginner", "description": "Cardio drill where heels kick back to touch the glutes alternately."},
    {"id": "jump_rope", "name": "Jump Rope", "muscleGroup": "full_body", "difficulty": "beginner", "description": "Classic cardio exercise that improves coordination, agility, and endurance."},
    {"id": "box_jumps", "name": "Box Jumps", "muscleGroup": "legs", "difficulty": "advanced", "description": "Plyometric exercise jumping onto a raised platform to build explosive power."},
    {"id": "step_ups", "name": "Step Ups", "muscleGroup": "legs", "difficulty": "beginner", "description": "Unilateral leg exercise stepping onto a bench, targeting quads and glutes."},
    {"id": "wall_sit", "name": "Wall Sit", "muscleGroup": "legs", "difficulty": "beginner", "description": "Isometric hold against a wall at 90 degrees, building quad endurance."},
    {"id": "glute_bridges", "name": "Glute Bridges", "muscleGroup": "legs", "difficulty": "beginner", "description": "Hip-thrust movement lying on the floor that activates glutes and hamstrings."},
    {"id": "donkey_kicks", "name": "Donkey Kicks", "muscleGroup": "legs", "difficulty": "beginner", "description": "On all-fours exercise kicking one leg back to isolate the glute."},
    {"id": "fire_hydrants", "name": "Fire Hydrants", "muscleGroup": "legs", "difficulty": "beginner", "description": "On all-fours lateral leg raise that targets hip abductors and glutes."},
    {"id": "superman", "name": "Superman", "muscleGroup": "back", "difficulty": "beginner", "description": "Prone back extension exercise strengthening the erector spinae and glutes."},
    {"id": "bird_dog", "name": "Bird Dog", "muscleGroup": "back", "difficulty": "beginner", "description": "Opposite arm-and-leg extension on all fours for core stability and balance."},
    {"id": "side_plank", "name": "Side Plank", "muscleGroup": "core", "difficulty": "intermediate", "description": "Lateral plank variation targeting the obliques and hip abductors."},
    {"id": "russian_twists", "name": "Russian Twists", "muscleGroup": "core", "difficulty": "intermediate", "description": "Seated rotational exercise that targets the obliques with or without weight."},
    {"id": "bicycle_crunches", "name": "Bicycle Crunches", "muscleGroup": "core", "difficulty": "intermediate", "description": "Alternating elbow-to-knee crunch that engages both rectus and oblique abs."},
    {"id": "flutter_kicks", "name": "Flutter Kicks", "muscleGroup": "core", "difficulty": "intermediate", "description": "Rapid alternating leg kicks while lying supine to work lower abs."},
    {"id": "twisters", "name": "Twisters", "muscleGroup": "core", "difficulty": "beginner", "description": "Standing or seated trunk rotation exercise to improve core flexibility."},
    {"id": "dumbbell_rows", "name": "Dumbbell Rows", "muscleGroup": "back", "difficulty": "intermediate", "description": "Unilateral pulling exercise targeting the lats, rhomboids, and rear delts."},
]

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"[WS] Client connected. Active: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        logger.info(f"[WS] Client disconnected. Active: {len(self.active_connections)}")

    async def send_json(self, websocket: WebSocket, data: dict):
        await websocket.send_text(json.dumps(data))

manager = ConnectionManager()

# HTTP endpoints
@app.get("/health", summary="Health check")
async def health_check():
    return {
        "status": "ok",
        "message": "Argus AI Server",
        "version": "1.0.0",
    }

@app.get("/exercises", summary="List all exercises")
async def get_exercises():
    return {"count": len(EXERCISES), "exercises": EXERCISES}

@app.get("/model-status", summary="Check model loader status")
async def get_model_status():
    status = model_loader.get_status()
    if status["is_loaded"]:
        message = "Custom trained model is active"
    else:
        message = "Using rule-based detection — train and add your model to ai-server/models/ to upgrade"
    return {
        "is_loaded": status["is_loaded"],
        "model_type": status["model_type"],
        "model_dir": status["model_dir"],
        "num_classes": status["num_classes"],
        "message": message
    }

# WebSocket endpoint
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)

    detector = PoseDetector()
    counter = ExerciseCounter(detector)
    frame_count = 0
    session_start = time.time()

    # Send ready signal immediately
    await manager.send_json(websocket, {
        "type": "connected",
        "message": "AI server ready",
    })

    try:
        while True:
            raw = await websocket.receive_text()

            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                await manager.send_json(websocket, {
                    "type": "error",
                    "message": "Invalid JSON",
                })
                continue

            msg_type = data.get("type", "")

            # Frame processing
            if msg_type == "frame":
                try:
                    b64_str = data.get("image", "")
                    if not b64_str:
                        continue

                    # Strip data-URL prefix
                    image_data = b64_str.split(",")[-1]

                    # Decode base64 → numpy array → BGR image
                    img_bytes = base64.b64decode(image_data)
                    np_arr = np.frombuffer(img_bytes, dtype=np.uint8)
                    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

                    if frame is None:
                        logger.warning(f"[WS] Frame decoding failed (returned None)")
                        continue

                    frame_count += 1
                    logger.debug(f"[WS] Frame {frame_count}: Decoded successfully")

                    # Run pose detection
                    landmarks, _ = detector.find_pose(frame)

                    if landmarks:
                        logger.debug(f"[WS] Frame {frame_count}: Landmarks extracted successfully")
                        exercise_result = counter.process_frame(landmarks, frame_count)
                        logger.info(
                            f"[WS] Frame {frame_count}: Prediction made = '{exercise_result['exercise']}' "
                            f"(confidence: {exercise_result['confidence']}) "
                            f"usingTrainedModel: {exercise_result.get('usingTrainedModel', False)}"
                        )

                        await manager.send_json(websocket, {
                            "type": "pose_result",
                            "landmarks": landmarks,
                            "exercise": exercise_result["exercise"],
                            "reps": exercise_result["reps"],
                            "formFeedback": exercise_result["feedback"],
                            "isCorrectForm": exercise_result["is_correct"],
                            "confidence": exercise_result["confidence"],
                            "usingTrainedModel": exercise_result.get("usingTrainedModel", False),
                            "angles": exercise_result.get("angles", {}),
                            "sessionTime": time.time() - session_start,
                            "frameCount": frame_count,
                        })
                        logger.debug(f"[WS] Frame {frame_count}: Sent result to client")
                    else:
                        logger.debug(f"[WS] Frame {frame_count}: No landmarks detected")
                        await manager.send_json(websocket, {
                            "type": "pose_result",
                            "landmarks": [],
                            "exercise": None,
                            "reps": 0,
                            "formFeedback": "Stand in front of camera",
                            "isCorrectForm": False,
                            "confidence": 0.0,
                            "usingTrainedModel": model_loader.is_loaded,
                            "angles": {},
                            "sessionTime": time.time() - session_start,
                            "frameCount": frame_count,
                        })
                        logger.debug(f"[WS] Frame {frame_count}: Sent empty result to client")

                except base64.binascii.Error:
                    logger.error(f"[WS] Malformed base64 data on frame {frame_count} — skipping")
                    continue
                except Exception as frame_err:
                    logger.exception(f"[WS] Frame processing error on frame {frame_count}: {frame_err}")
                    continue

            # Exercise Hint set
            elif msg_type == "set_exercise_hint":
                ex_id = data.get("exerciseId")
                counter.set_exercise_hint(ex_id)
                logger.info(f"[WS] Exercise hint set to: {ex_id}")
                await manager.send_json(websocket, {
                    "type": "hint_set",
                    "exerciseId": ex_id
                })

            # Exercise Hint clear
            elif msg_type == "clear_exercise_hint":
                counter.clear_exercise_hint()
                logger.info("[WS] Exercise hint cleared")
                await manager.send_json(websocket, {
                    "type": "hint_cleared"
                })

            # Ping / pong
            elif msg_type == "ping":
                await manager.send_json(websocket, {
                    "type": "pong",
                    "timestamp": time.time(),
                })

            # Stop session
            elif msg_type == "stop":
                logger.info(f"[WS] Session stop requested. Total frames: {frame_count}")
                await manager.send_json(websocket, {
                    "type": "session_ended",
                    "totalFrames": frame_count,
                })
                break

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as exc:
        logger.error(f"[WS] Unexpected error: {exc}")
        try:
            await manager.send_json(websocket, {
                "type": "error",
                "message": str(exc),
            })
        except Exception:
            pass
        manager.disconnect(websocket)

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=HOST,
        port=PORT,
        reload=True,
    )
