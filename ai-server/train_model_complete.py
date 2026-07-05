"""
ARGUS — Complete Model Training Script
=======================================
Run this from inside your ai-server folder:
    source venv/bin/activate
    python train_model_complete.py

This script:
1. Loads all your CSV datasets
2. Extracts features using the EXACT same method as feature_extractor.py
3. Trains a Random Forest classifier
4. Saves model + labels to models/ folder
5. Tests the model so you can see expected accuracy
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
from sklearn.preprocessing import LabelEncoder
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
import pickle
import json
import os
import warnings
warnings.filterwarnings('ignore')

print("=" * 60)
print("ARGUS — Model Training")
print("=" * 60)

# ─────────────────────────────────────────────────────────────
# STEP 1: Load Dataset 1 — exercise_angles.csv (main dataset)
# ─────────────────────────────────────────────────────────────
print("\n[1/5] Loading datasets...")

# This is the angle calculation method used in exercise_angles.csv
# We must match this EXACTLY in feature_extractor.py
# Angles: Shoulder, Elbow, Hip, Knee, Ankle (at joint, in degrees)
# Ground angles: Shoulder, Elbow, Hip (angle to horizontal)

rows = []

# Load Dataset 1
dataset1_path = 'data/exercise_angles.csv'
if os.path.exists(dataset1_path):
    df1 = pd.read_csv(dataset1_path)
    print(f"  Dataset 1: {len(df1)} rows, exercises: {df1['Label'].unique().tolist()}")
    
    # Map exercise names to our app's exercise IDs
    label_map_d1 = {
        'Jumping Jacks': 'jumping_jacks',
        'Squats': 'squats', 
        'Push Ups': 'pushups',
        'Pull ups': 'pullups',
        'Russian twists': 'russian_twists'
    }
    
    for _, row in df1.iterrows():
        label = label_map_d1.get(row['Label'])
        if label is None:
            continue
        rows.append({
            'exercise': label,
            'shoulder_angle': row['Shoulder_Angle'],
            'elbow_angle': row['Elbow_Angle'],
            'hip_angle': row['Hip_Angle'],
            'knee_angle': row['Knee_Angle'],
            'ankle_angle': row['Ankle_Angle'],
            'shoulder_ground': row['Shoulder_Ground_Angle'],
            'elbow_ground': row['Elbow_Ground_Angle'],
            'hip_ground': row['Hip_Ground_Angle'],
        })
else:
    print(f"  WARNING: {dataset1_path} not found — skipping dataset 1")

# Load Dataset 2 — new angles.csv + labels.csv
dataset2_angles = 'data/new_angles.csv'
dataset2_labels = 'data/new_labels.csv'

if os.path.exists(dataset2_angles) and os.path.exists(dataset2_labels):
    df2_angles = pd.read_csv(dataset2_angles)
    df2_labels = pd.read_csv(dataset2_labels)
    df2 = pd.merge(df2_angles, df2_labels, on='pose_id')
    print(f"  Dataset 2: {len(df2)} rows, poses: {df2['pose'].unique().tolist()}")
    
    # Map up/down phases to exercise names
    # Remove _up/_down suffix to get base exercise
    def get_exercise(pose):
        base = pose.replace('_up', '').replace('_down', '')
        mapping = {
            'jumping_jacks': 'jumping_jacks',
            'pushups': 'pushups',
            'squats': 'squats',
            'pullups': 'pullups',
            'situp': 'sit_ups',
        }
        return mapping.get(base)
    
    # Column names in dataset 2 angles file
    # right_elbow_right_shoulder_right_hip = shoulder angle
    # right_hip_right_knee_right_ankle = knee angle
    # left_hip_left_knee_left_ankle = knee angle (left)
    # right_wrist_right_elbow_right_shoulder = elbow angle
    # left_wrist_left_elbow_left_shoulder = elbow angle (left)
    
    for _, row in df2.iterrows():
        label = get_exercise(row['pose'])
        if label is None:
            continue
        
        # Average left and right sides for better robustness
        shoulder_angle = (row['right_elbow_right_shoulder_right_hip'] + 
                         row['left_elbow_left_shoulder_left_hip']) / 2
        knee_angle = (row['right_hip_right_knee_right_ankle'] + 
                     row['left_hip_left_knee_left_ankle']) / 2
        elbow_angle = (row['right_wrist_right_elbow_right_shoulder'] + 
                      row['left_wrist_left_elbow_left_shoulder']) / 2
        hip_angle = row['right_knee_mid_hip_left_knee']
        
        rows.append({
            'exercise': label,
            'shoulder_angle': shoulder_angle,
            'elbow_angle': elbow_angle,
            'hip_angle': hip_angle,
            'knee_angle': knee_angle,
            'ankle_angle': 160.0,  # Not in this dataset, use neutral value
            'shoulder_ground': 90.0,  # Not in this dataset
            'elbow_ground': 90.0,
            'hip_ground': 90.0,
        })
else:
    print(f"  INFO: Dataset 2 not found at {dataset2_angles} — using only dataset 1")
    print(f"  To use dataset 2: rename your files to data/new_angles.csv and data/new_labels.csv")

# Load image-extracted data
image_csv = 'data/image_angles_extracted.csv'
if os.path.exists(image_csv):
    df_img = pd.read_csv(image_csv)
    print(f"  Image dataset: {len(df_img)} rows")
    print(f"  {df_img['Label'].value_counts().to_dict()}")
    for _, row in df_img.iterrows():
        rows.append({
            'exercise': row['Label'],
            'shoulder_angle': row['shoulder_angle'],
            'elbow_angle': row['elbow_angle'],
            'hip_angle': row['hip_angle'],
            'knee_angle': row['knee_angle'],
            'ankle_angle': row['ankle_angle'],
            'shoulder_ground': row['shoulder_ground'],
            'elbow_ground': row['elbow_ground'],
            'hip_ground': row['hip_ground'],
        })

# Load video-extracted data
video_csv = 'data/video_angles_extracted.csv'
if os.path.exists(video_csv):
    df_video = pd.read_csv(video_csv)
    print(f"  Video dataset: {len(df_video)} rows")
    print(f"  {df_video['Label'].value_counts().to_dict()}")
    for _, row in df_video.iterrows():
        rows.append({
            'exercise': row['Label'],
            'shoulder_angle': row['shoulder_angle'],
            'elbow_angle': row['elbow_angle'],
            'hip_angle': row['hip_angle'],
            'knee_angle': row['knee_angle'],
            'ankle_angle': row['ankle_angle'],
            'shoulder_ground': row['shoulder_ground'],
            'elbow_ground': row['elbow_ground'],
            'hip_ground': row['hip_ground'],
        })

if len(rows) == 0:
    print("\nERROR: No data loaded. Make sure data/exercise_angles.csv exists.")
    exit(1)

df = pd.DataFrame(rows)
print(f"\n  Total combined: {len(df)} rows")
print(f"  Exercises: {sorted(df['exercise'].unique().tolist())}")
print(f"\n  Per exercise counts:")
for ex, count in df['exercise'].value_counts().items():
    print(f"    {ex}: {count}")

# ─────────────────────────────────────────────────────────────
# STEP 2: Prepare features
# These EXACT 8 features must match feature_extractor.py
# ─────────────────────────────────────────────────────────────
print("\n[2/5] Preparing features...")

FEATURE_COLUMNS = [
    'shoulder_angle',   # angle at shoulder joint
    'elbow_angle',      # angle at elbow joint
    'hip_angle',        # angle at hip joint
    'knee_angle',       # angle at knee joint
    'ankle_angle',      # angle at ankle joint
    'shoulder_ground',  # shoulder line angle to horizontal
    'elbow_ground',     # upper arm angle to horizontal
    'hip_ground',       # torso angle to horizontal
]

X = df[FEATURE_COLUMNS].fillna(0).values
y = df['exercise'].values

print(f"  Feature matrix shape: {X.shape}")
print(f"  Feature ranges:")
for i, col in enumerate(FEATURE_COLUMNS):
    print(f"    {col}: min={X[:,i].min():.1f}, max={X[:,i].max():.1f}, mean={X[:,i].mean():.1f}")

# ─────────────────────────────────────────────────────────────
# STEP 3: Encode labels
# ─────────────────────────────────────────────────────────────
le = LabelEncoder()
y_encoded = le.fit_transform(y)

print(f"\n  Label encoding:")
for i, cls in enumerate(le.classes_):
    count = (y == cls).sum()
    print(f"    {i} → {cls} ({count} samples)")

# ─────────────────────────────────────────────────────────────
# STEP 4: Train model
# ─────────────────────────────────────────────────────────────
print("\n[3/5] Training model...")

X_train, X_test, y_train, y_test = train_test_split(
    X, y_encoded, 
    test_size=0.2, 
    random_state=42, 
    stratify=y_encoded
)

print(f"  Train: {len(X_train)} samples, Test: {len(X_test)} samples")

# Random Forest — best for this type of angle/pose data
# Fast, accurate, no normalization needed, works well with small datasets
model = RandomForestClassifier(
    n_estimators=300,       # More trees = more stable predictions
    max_depth=20,           # Deep enough to capture complex patterns
    min_samples_split=5,    # Prevent overfitting
    min_samples_leaf=2,     # Prevent overfitting
    random_state=42,
    n_jobs=-1,              # Use all CPU cores
    class_weight='balanced' # Handle class imbalance automatically
)

model.fit(X_train, y_train)
print("  Training complete!")

# ─────────────────────────────────────────────────────────────
# STEP 5: Evaluate
# ─────────────────────────────────────────────────────────────
print("\n[4/5] Evaluating model...")

y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print(f"\n  Overall Accuracy: {accuracy * 100:.2f}%")
print(f"\n  Detailed Report:")
print(classification_report(
    y_test, y_pred, 
    target_names=le.classes_,
    digits=3
))

# Feature importance
print("  Feature Importance (which angles matter most):")
importances = model.feature_importances_
for feat, imp in sorted(zip(FEATURE_COLUMNS, importances), key=lambda x: -x[1]):
    bar = '█' * int(imp * 40)
    print(f"    {feat:<20} {bar} {imp:.3f}")

# Cross validation for more reliable estimate
print(f"\n  5-fold Cross Validation:")
cv_scores = cross_val_score(model, X, y_encoded, cv=5, n_jobs=-1)
print(f"    Scores: {[f'{s:.3f}' for s in cv_scores]}")
print(f"    Mean: {cv_scores.mean():.3f} (+/- {cv_scores.std() * 2:.3f})")

# ─────────────────────────────────────────────────────────────
# STEP 6: Save model and labels
# ─────────────────────────────────────────────────────────────
print("\n[5/5] Saving model...")

os.makedirs('models', exist_ok=True)

# Save model
model_path = 'models/exercise_classifier.pkl'
with open(model_path, 'wb') as f:
    pickle.dump(model, f)
print(f"  Model saved: {model_path}")

# Save label encoder (needed for prediction)
encoder_path = 'models/label_encoder.pkl'
with open(encoder_path, 'wb') as f:
    pickle.dump(le, f)
print(f"  Label encoder saved: {encoder_path}")

# Save labels.json — maps index to exercise_id
# This is what your app reads via ModelLoader
labels_dict = {str(i): cls for i, cls in enumerate(le.classes_)}
labels_path = 'models/labels.json'
with open(labels_path, 'w') as f:
    json.dump(labels_dict, f, indent=2)
print(f"  Labels saved: {labels_path}")
print(f"  Label map: {labels_dict}")

# Save feature column order — CRITICAL for matching live extraction
feature_meta = {
    'feature_columns': FEATURE_COLUMNS,
    'num_features': len(FEATURE_COLUMNS),
    'classes': le.classes_.tolist(),
    'accuracy': float(accuracy),
    'num_training_samples': len(X_train)
}
meta_path = 'models/model_meta.json'
with open(meta_path, 'w') as f:
    json.dump(feature_meta, f, indent=2)
print(f"  Metadata saved: {meta_path}")

print("\n" + "=" * 60)
print("TRAINING COMPLETE")
print("=" * 60)
print(f"Accuracy: {accuracy * 100:.2f}%")
print(f"Model covers {len(le.classes_)} exercises: {le.classes_.tolist()}")
print(f"\nNext step: restart your Python server")
print(f"  python main.py")
print(f"\nThen check: http://localhost:8000/model-status")
print(f"It should show: is_loaded: true")
print("=" * 60)
