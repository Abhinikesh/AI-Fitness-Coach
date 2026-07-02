import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from sklearn.preprocessing import LabelEncoder
import pickle
import json
import os

# Load dataset 1
df = pd.read_csv('data/exercise_angles.csv')

print("Dataset shape:", df.shape)
print("Exercises:", df['Label'].unique())
print("Counts:\n", df['Label'].value_counts())

# Features — use the angle columns only
feature_cols = [
    'Shoulder_Angle', 'Elbow_Angle', 'Hip_Angle',
    'Knee_Angle', 'Ankle_Angle', 'Shoulder_Ground_Angle',
    'Elbow_Ground_Angle', 'Hip_Ground_Angle'
]

X = df[feature_cols].fillna(0).values
y = df['Label'].values

# Encode labels
le = LabelEncoder()
y_encoded = le.fit_transform(y)

print("\nLabel mapping:")
for i, label in enumerate(le.classes_):
    print(f"  {i}: {label}")

# Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
)

# Train Random Forest
print("\nTraining Random Forest...")
model = RandomForestClassifier(
    n_estimators=200,
    max_depth=15,
    random_state=42,
    n_jobs=-1
)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"\nAccuracy: {accuracy * 100:.2f}%")
print("\nDetailed Report:")
print(classification_report(y_test, y_pred, target_names=le.classes_))

# Save model
os.makedirs('models', exist_ok=True)
with open('models/exercise_classifier.pkl', 'wb') as f:
    pickle.dump(model, f)

# Save label map — maps index to exercise id
exercise_id_map = {
    'Push Ups': 'pushups',
    'Pull ups': 'pullups',
    'Jumping Jacks': 'jumping_jacks',
    'Squats': 'squats',
    'Russian twists': 'russian_twists'
}

label_map = {}
for i, label in enumerate(le.classes_):
    label_map[str(i)] = exercise_id_map.get(label, label.lower().replace(' ', '_'))

with open('models/labels.json', 'w') as f:
    json.dump(label_map, f, indent=2)

print("\nModel saved to models/exercise_classifier.pkl")
print("Labels saved to models/labels.json")
print("\nLabel map:", label_map)