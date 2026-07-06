# ai-server/clean_and_process_data.py

import pandas as pd
import numpy as np
from sklearn.utils import resample
import os

print("Loading all raw data...")

all_dfs = []

# Load all CSV files
csv_files = [
    ('data/exercise_angles.csv', 'original'),
    ('data/image_angles_extracted.csv', 'images'),
    ('data/video_angles_extracted.csv', 'videos'),
]

FEATURE_COLS = [
    'shoulder_angle', 'elbow_angle', 'hip_angle', 'knee_angle',
    'ankle_angle', 'shoulder_ground', 'elbow_ground', 'hip_ground'
]

label_map_original = {
    'Push Ups': 'pushups', 'Pull ups': 'pullups',
    'Jumping Jacks': 'jumping_jacks', 'Squats': 'squats',
    'Russian twists': 'russian_twists'
}

for path, source in csv_files:
    if not os.path.exists(path):
        print(f"Skipping {path} — not found")
        continue
    df = pd.read_csv(path)
    
    # Standardize column names
    df.columns = [c.strip().lower().replace(' ', '_') for c in df.columns]
    
    # Standardize label column
    if 'label' in df.columns:
        df['exercise'] = df['label'].map(label_map_original).fillna(df['label'])
    
    # Rename ground angle columns if needed
    rename_map = {
        'shoulder_angle': 'shoulder_angle',
        'elbow_angle': 'elbow_angle',
        'hip_angle': 'hip_angle',
        'knee_angle': 'knee_angle',
        'ankle_angle': 'ankle_angle',
        'shoulder_ground_angle': 'shoulder_ground',
        'elbow_ground_angle': 'elbow_ground',
        'hip_ground_angle': 'hip_ground',
    }
    df = df.rename(columns=rename_map)
    
    df['source'] = source
    all_dfs.append(df)
    print(f"Loaded {path}: {len(df)} rows")

if not all_dfs:
    print("Error: No raw CSV files found. Cannot continue.")
    exit(1)

df_all = pd.concat(all_dfs, ignore_index=True)
print(f"\nTotal raw rows: {len(df_all)}")

# STEP 1 — Remove rows with missing features
print("\n[1] Removing rows with missing values...")
df_all = df_all.dropna(subset=['exercise'])
for col in FEATURE_COLS:
    if col not in df_all.columns:
        df_all[col] = 90.0  # fill missing ground angles with neutral value
df_all = df_all.dropna(subset=FEATURE_COLS)
print(f"After removing missing: {len(df_all)} rows")

# STEP 2 — Remove physically impossible angles
print("\n[2] Removing impossible angle values...")
for col in FEATURE_COLS:
    df_all = df_all[df_all[col].between(0, 180)]
print(f"After angle validation: {len(df_all)} rows")

# STEP 3 — Remove outliers using IQR per exercise per feature
print("\n[3] Removing outliers...")
cleaned_dfs = []
for exercise in df_all['exercise'].unique():
    df_ex = df_all[df_all['exercise'] == exercise].copy()
    mask = pd.Series([True] * len(df_ex), index=df_ex.index)
    
    for col in ['shoulder_angle', 'elbow_angle', 'hip_angle', 'knee_angle']:
        Q1 = df_ex[col].quantile(0.05)
        Q3 = df_ex[col].quantile(0.95)
        IQR = Q3 - Q1
        lower = Q1 - 2.0 * IQR
        upper = Q3 + 2.0 * IQR
        mask = mask & df_ex[col].between(lower, upper)
    
    df_clean = df_ex[mask]
    removed = len(df_ex) - len(df_clean)
    print(f"  {exercise}: {len(df_ex)} → {len(df_clean)} ({removed} outliers removed)")
    cleaned_dfs.append(df_clean)

df_clean = pd.concat(cleaned_dfs, ignore_index=True)
print(f"After outlier removal: {len(df_clean)} rows")

# STEP 4 — Data augmentation (horizontal flip)
print("\n[4] Augmenting data with horizontal flip...")
df_flip = df_clean.copy()
# Flipping horizontally swaps left/right but angles stay same
# Just add small random noise to simulate variation
noise_cols = ['shoulder_angle', 'elbow_angle', 'hip_angle', 'knee_angle']
for col in noise_cols:
    df_flip[col] = df_flip[col] + np.random.normal(0, 2, len(df_flip))
    df_flip[col] = df_flip[col].clip(0, 180)
df_flip['source'] = 'augmented'
df_augmented = pd.concat([df_clean, df_flip], ignore_index=True)
print(f"After augmentation: {len(df_augmented)} rows")

# STEP 5 — Balance classes
print("\n[5] Balancing classes...")
counts = df_augmented['exercise'].value_counts()
print("Before balancing:")
for ex, count in counts.items():
    print(f"  {ex}: {count}")

# Target: use median count, cap at 15000, min at 1000
median_count = int(counts.median())
target_count = min(max(median_count, 1000), 15000)
print(f"\nTarget samples per exercise: {target_count}")

balanced_dfs = []
for exercise in df_augmented['exercise'].unique():
    df_ex = df_augmented[df_augmented['exercise'] == exercise]
    
    if len(df_ex) >= target_count:
        # Downsample
        df_sampled = resample(df_ex, n_samples=target_count, 
                             random_state=42, replace=False)
    else:
        # Upsample with replacement
        df_sampled = resample(df_ex, n_samples=target_count,
                             random_state=42, replace=True)
    balanced_dfs.append(df_sampled)

df_balanced = pd.concat(balanced_dfs, ignore_index=True)
print("\nAfter balancing:")
for ex, count in df_balanced['exercise'].value_counts().items():
    print(f"  {ex}: {count}")

# STEP 6 — Save clean data
print("\n[6] Saving cleaned data...")
os.makedirs('data', exist_ok=True)

# Keep only needed columns
save_cols = FEATURE_COLS + ['exercise']
df_final = df_balanced[save_cols].copy()
df_final = df_final.rename(columns={'exercise': 'Label'})

output_path = 'data/cleaned_training_data.csv'
df_final.to_csv(output_path, index=False)

print(f"Saved {len(df_final)} rows to {output_path}")
print(f"\nFinal dataset:")
print(df_final['Label'].value_counts().to_string())
print(f"\nNow run: python train_model_complete.py")
print("Make sure to update dataset1_path in train_model_complete.py to use:")
print(f"  data/cleaned_training_data.csv")
