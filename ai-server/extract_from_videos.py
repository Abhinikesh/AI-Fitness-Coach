import cv2
import mediapipe as mp
import pandas as pd
import numpy as np
import os

mp_pose = mp.solutions.pose
pose = mp_pose.Pose(
    static_image_mode=False,
    model_complexity=1,
    min_detection_confidence=0.6,
    min_tracking_confidence=0.5
)

def calculate_angle(a, b, c):
    a, b, c = np.array(a), np.array(b), np.array(c)
    ba, bc = a-b, c-b
    cosine = np.dot(ba,bc)/(np.linalg.norm(ba)*np.linalg.norm(bc)+1e-10)
    return float(np.degrees(np.arccos(np.clip(cosine,-1,1))))

def ground_angle(a, b):
    return float(abs(np.degrees(np.arctan2(b[1]-a[1], b[0]-a[0]))))

def extract_from_video(video_path, exercise_label, output_rows):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print(f"  Cannot open: {video_path}")
        return 0

    frame_count = 0
    extracted = 0

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        frame_count += 1
        if frame_count % 3 != 0:
            continue

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = pose.process(rgb)

        if not results.pose_landmarks:
            continue

        lm = results.pose_landmarks.landmark
        def pt(i): return [lm[i].x, lm[i].y]

        ls,rs = pt(11),pt(12)
        le,re = pt(13),pt(14)
        lw,rw = pt(15),pt(16)
        lh,rh = pt(23),pt(24)
        lk,rk = pt(25),pt(26)
        la,ra = pt(27),pt(28)
        ms = [(ls[0]+rs[0])/2,(ls[1]+rs[1])/2]
        mh = [(lh[0]+rh[0])/2,(lh[1]+rh[1])/2]
        fl = [la[0]+.05,la[1]+.05]
        fr = [ra[0]+.05,ra[1]+.05]

        try:
            row = {
                'shoulder_angle': (calculate_angle(le,ls,lh)+calculate_angle(re,rs,rh))/2,
                'elbow_angle':    (calculate_angle(ls,le,lw)+calculate_angle(rs,re,rw))/2,
                'hip_angle':      (calculate_angle(ls,lh,lk)+calculate_angle(rs,rh,rk))/2,
                'knee_angle':     (calculate_angle(lh,lk,la)+calculate_angle(rh,rk,ra))/2,
                'ankle_angle':    (calculate_angle(lk,la,fl)+calculate_angle(rk,ra,fr))/2,
                'shoulder_ground': ground_angle(ms,mh),
                'elbow_ground':   (ground_angle(ls,le)+ground_angle(rs,re))/2,
                'hip_ground':     ground_angle(lh,rh),
                'Label':          exercise_label
            }
            output_rows.append(row)
            extracted += 1
        except Exception as e:
            continue

    cap.release()
    return extracted

VIDEO_BASE = 'data/videos'
EXERCISES = {
    'pushups':           'pushups',
    'squats':            'squats',
    'jumping_jacks':     'jumping_jacks',
    'pullups':           'pullups',
    'lunges':            'lunges',
    'burpees':           'burpees',
    'high_knees':        'high_knees',
    'sit_ups':           'sit_ups',
    'crunches':          'crunches',
    'mountain_climbers': 'mountain_climbers',
    'bicep_curls':       'bicep_curls',
    'shoulder_press':    'shoulder_press',
    'russian_twists':    'russian_twists',
    'plank':             'plank',
    'lateral_raises':    'lateral_raises',
    'rope_skipping':     'jump_rope',
}

all_rows = []
total_extracted = 0

for folder_name, exercise_id in EXERCISES.items():
    folder_path = os.path.join(VIDEO_BASE, folder_name)
    if not os.path.exists(folder_path):
        print(f'Skipping {folder_name} — folder not found')
        continue

    videos = [f for f in os.listdir(folder_path)
              if f.lower().endswith(('.mp4','.mov','.avi','.MOV','.MP4','.mkv'))]

    if not videos:
        print(f'Skipping {folder_name} — no videos found')
        continue

    print(f'\nProcessing {folder_name} ({len(videos)} videos)...')
    exercise_total = 0

    for video_file in videos:
        video_path = os.path.join(folder_path, video_file)
        count = extract_from_video(video_path, exercise_id, all_rows)
        exercise_total += count
        print(f'  {video_file}: {count} frames extracted')

    total_extracted += exercise_total
    print(f'  Total for {folder_name}: {exercise_total} frames')

print(f'\nTotal extracted: {total_extracted} frames')

if all_rows:
    df = pd.DataFrame(all_rows)
    os.makedirs('data', exist_ok=True)
    output_path = 'data/video_angles_extracted.csv'
    df.to_csv(output_path, index=False)
    print(f'Saved to {output_path}')
    print('\nPer exercise:')
    print(df['Label'].value_counts().to_string())
else:
    print('No data extracted')

pose.close()
