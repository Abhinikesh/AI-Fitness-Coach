import cv2, mediapipe as mp, pandas as pd, numpy as np, os

pose = mp.solutions.pose.Pose(static_image_mode=True, model_complexity=2, min_detection_confidence=0.4)

def angle(a,b,c):
    a,b,c=np.array(a),np.array(b),np.array(c)
    ba,bc=a-b,c-b
    return float(np.degrees(np.arccos(np.clip(np.dot(ba,bc)/(np.linalg.norm(ba)*np.linalg.norm(bc)+1e-10),-1,1))))

def gangle(a,b):
    return float(abs(np.degrees(np.arctan2(b[1]-a[1],b[0]-a[0]))))

def process(path,label):
    img=cv2.imread(path)
    if img is None: return None
    r=pose.process(cv2.cvtColor(img,cv2.COLOR_BGR2RGB))
    if not r.pose_landmarks: return None
    lm=r.pose_landmarks.landmark
    def p(i): return [lm[i].x,lm[i].y]
    ls,rs,le,re,lw,rw=p(11),p(12),p(13),p(14),p(15),p(16)
    lh,rh,lk,rk,la,ra=p(23),p(24),p(25),p(26),p(27),p(28)
    ms=[(ls[0]+rs[0])/2,(ls[1]+rs[1])/2]
    mh=[(lh[0]+rh[0])/2,(lh[1]+rh[1])/2]
    fl=[la[0]+.05,la[1]+.05]; fr=[ra[0]+.05,ra[1]+.05]
    return {'shoulder_angle':(angle(le,ls,lh)+angle(re,rs,rh))/2,
            'elbow_angle':(angle(ls,le,lw)+angle(rs,re,rw))/2,
            'hip_angle':(angle(ls,lh,lk)+angle(rs,rh,rk))/2,
            'knee_angle':(angle(lh,lk,la)+angle(rh,rk,ra))/2,
            'ankle_angle':(angle(lk,la,fl)+angle(rk,ra,fr))/2,
            'shoulder_ground':gangle(ms,mh),
            'elbow_ground':(gangle(ls,le)+gangle(rs,re))/2,
            'hip_ground':gangle(lh,rh),'Label':label}

BASE='data/images'
EXERCISES={'pushups':'pushups','squats':'squats','jumping_jacks':'jumping_jacks',
           'pullups':'pullups','lunges':'lunges','burpees':'burpees',
           'high_knees':'high_knees','sit_ups':'sit_ups','crunches':'crunches',
           'mountain_climbers':'mountain_climbers','bicep_curls':'bicep_curls',
           'shoulder_press':'shoulder_press','russian_twists':'russian_twists',
           'plank':'plank','lateral_raises':'lateral_raises'}

rows=[]
for folder,label in EXERCISES.items():
    path=os.path.join(BASE,folder)
    if not os.path.exists(path): print(f'Skip {folder}'); continue
    imgs=[f for f in os.listdir(path) if f.lower().endswith(('.jpg','.jpeg','.png','.webp'))]
    if not imgs: print(f'No images in {folder}'); continue
    print(f'Processing {folder} ({len(imgs)} images)...')
    ok=fail=0
    for f in imgs:
        r=process(os.path.join(path,f),label)
        if r: rows.append(r); ok+=1
        else: fail+=1
    print(f'  OK:{ok} Failed:{fail}')

if rows:
    df=pd.DataFrame(rows)
    os.makedirs('data',exist_ok=True)
    df.to_csv('data/image_angles_extracted.csv',index=False)
    print(f'\nTotal: {len(df)} rows saved to data/image_angles_extracted.csv')
    print(df['Label'].value_counts().to_string())
else:
    print('No data extracted')
pose.close()
