# Argus — AI Fitness Coach

> A world-class, full-stack AI-powered fitness coaching app that uses your webcam and real-time pose detection to count exercise reps, coach you with voice feedback, and track your fitness history.

---

## ✨ Features

- 🎥 **Real-time pose detection** via webcam using MediaPipe
- 🔢 **Automatic rep counting** for 32 exercises
- 📦 **Slide-in counter boxes** from both sides of the screen per exercise
- 🎙️ **AI voice coaching** — compliments, form corrections, rest reminders
- 💡 **Exercise recommendations** when idle for 20–30 seconds
- 📊 **Session dashboard** with charts and history
- 🔐 **Google Sign-In** authentication

---

## 🗂️ Project Structure

```
ai-exercise-observer/
├── frontend/       React (Vite) + Tailwind CSS + Framer Motion
├── backend/        Node.js + Express + MongoDB (Mongoose)
└── ai-server/      Python + FastAPI + WebSocket + MediaPipe
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| npm | ≥ 9 |
| Python | ≥ 3.10 |
| pip | latest |

---

### 1️⃣ Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Runs on **http://localhost:5173**

---

### 2️⃣ Backend (Node.js + Express)

```bash
cd backend
npm install
npm run dev
```

Runs on **http://localhost:5001**

---

### 3️⃣ AI Server (Python + FastAPI)

```bash
cd ai-server
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

Runs on **http://localhost:8000** (WebSocket: **ws://localhost:8000/ws**)

---

## 🔑 Environment Variables

### `frontend/.env`

| Variable | Description |
|----------|-------------|
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth 2.0 client ID |
| `VITE_API_URL` | Node backend base URL (`http://localhost:5001`) |
| `VITE_WS_URL` | Python AI server WebSocket URL (`ws://localhost:8000`) |

### `backend/.env`

| Variable | Description |
|----------|-------------|
| `PORT` | Express server port (default `5001`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for signing JWTs |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 client ID |
| `NODE_ENV` | `development` or `production` |
| `FRONTEND_URL` | Allowed CORS origin (`http://localhost:5173`) |

### `ai-server/.env`

| Variable | Description |
|----------|-------------|
| `HOST` | FastAPI host (default `0.0.0.0`) |
| `PORT` | FastAPI port (default `8000`) |
| `FRONTEND_URL` | Allowed CORS origin (`http://localhost:5173`) |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend UI | React 18, Vite, Tailwind CSS, Framer Motion |
| Routing | React Router v6 |
| Auth | Google OAuth 2.0, JWT |
| HTTP client | Axios |
| Charts | Recharts |
| Notifications | React Hot Toast |
| Icons | Lucide React |
| Backend API | Node.js, Express 4 |
| Database | MongoDB (Mongoose ODM) |
| Security | Helmet, express-rate-limit, bcryptjs |
| AI / Pose | Python, FastAPI, MediaPipe, OpenCV |
| Real-time | WebSocket (native FastAPI + React) |
| ML Models | MediaPipe Pose (BlazePose) |

---

## 🏗️ Development Roadmap

| Part | Focus |
|------|-------|
| **Part 1** ✅ | Project structure & configuration |
| **Part 2** ✅ | Google Auth (Login page + JWT flow) |
| **Part 3** ✅ | Webcam feed & pose skeleton overlay |
| **Part 4** ✅ | Exercise selection UI |
| **Part 5** ✅ | MediaPipe pose detection on AI server |
| **Part 6** ✅ | Rep counting per exercise |
| **Part 7** ✅ | Slide-in counter boxes (Framer Motion) |
| **Part 8** ✅ | AI voice coaching |
| **Part 9** ✅ | Idle detection & exercise recommendations |
| **Part 10** ✅ | Dashboard & session history |
| **Part 11** ✅ | MongoDB data persistence |
| **Part 12** ✅ | Polish, testing & deployment |

---

## 📄 License

MIT © Argus
