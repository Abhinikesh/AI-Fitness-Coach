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
# STEP 1: Load pre-cleaned training dataset
# ─────────────────────────────────────────────────────────────
print("\n[1/5] Loading datasets...")

rows = []

# Check if cleaned data exists — use it if available
cleaned_path = 'data/cleaned_training_data.csv'
if os.path.exists(cleaned_path):
    print("Using pre-cleaned dataset...")
    df_clean = pd.read_csv(cleaned_path)
    print(f"Loaded {len(df_clean)} rows")
    print(df_clean['Label'].value_counts().to_string())
    for _, row in df_clean.iterrows():
        rows.append({
            'exercise': row['Label'],
            'shoulder_angle': row['shoulder_angle'],
            'elbow_angle': row['elbow_angle'],
            'hip_angle': row['hip_angle'],
            'knee_angle': row['knee_angle'],
            'ankle_angle': row['ankle_angle'],
            'shoulder_ground': row.get('shoulder_ground', 90.0),
            'elbow_ground': row.get('elbow_ground', 90.0),
            'hip_ground': row.get('hip_ground', 90.0),
        })
else:
    print("No cleaned data found.")
    print("Run: python clean_and_process_data.py first")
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
