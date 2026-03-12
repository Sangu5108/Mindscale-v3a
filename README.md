# MindScale AI 🧠

MindScale AI is a modern, comprehensive mental wellness platform that combines clinical psychology with advanced generative AI, speech analysis, facial emotion detection, and natural language processing to provide a holistic view of your mental state.

## 🌟 Overview
MindScale AI was recently upgraded into a modern two-tier architecture:
- **Backend:** A robust **FastAPI** service encapsulating machine learning models, database interactions, clinical scoring logic, and Gemini AI integration. 
- **Frontend:** A beautiful, responsive, and animated user interface built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS v4**.

## ✨ Key Features

### 1. Dynamic Clinical Assessments
- Incorporates standard clinical questionnaires (PHQ-9, GAD-7) with a dynamic twist.
- **Gemini AI Integration**: Fetches personalized, casual check-in questions on-the-fly based on recent vocal and psychological metrics to keep daily check-ins engaging and relevant.

### 2. Multi-Modal Biomarker Tracking
- **NLP Text Journaling**: Uses NLTK and TextBlob for semantic linguistic text analysis and stress detection based on what you write.
- **Voice Analysis**: Continuous acoustic recording that analyzes pitch and tempo variations to detect emotional stress.
- **Facial Emotion Recognition**: Uses device cameras for real-time computer vision analysis (simulated via DeepFace/OpenCV methodologies) to detect micro-expressions, including positive and negative emotional states (Anger, Sadness, Fear, Disgust).

### 3. Comprehensive Dashboard & Scoring
- **MindScale Composite Index (MCI)**: A proprietary scoring algorithm that aggregates your clinical, NLP, Voice, and facial metrics into a single holistic wellness score (0-100).
- **4-Tiered Grading System**: Categorizes your wellness into **Healthy**, **Stressed**, **At Risk**, or **Crisis**, providing elaborate, human-readable behavioral insights and recommended actions.
- **Detailed Biomarker Cards**: Visual circular gauges (powered by Recharts and custom SVGs) breaking down your Psychological, NLP, Voice, and Goal Progress sub-scores.

### 4. Interactive Daily Goals
- Track short-term and long-term wellness objectives.
- Submit daily check-ins that evaluate your effort and consistency, feeding directly back into your overall MCI.

### 5. Nearby Clinical Resources
- Integrated Google Maps functionality to help locate nearby mental health clinics and professionals based on your current location.

---

## 🏗️ Architecture & Tech Stack

### 1. The Backend (Python/FastAPI)
- **Framework:** FastAPI (served via Uvicorn)
- **Database:** SQLite3 for managing users, scores, emotional analysis, goals, and history.
- **AI/ML:** Google Generative AI (Gemini 2.5 Flash) for dynamic question generation.
- **Engines:** Modularized logic for `questionnaire_engine`, `nlp_engine`, `emotion_engine`.

### 2. The Frontend (React/Vite)
- **Framework:** React 19 + TypeScript
- **Bundler:** Vite
- **Styling:** Tailwind CSS v4 using a custom, soothing styling palette (`brand-blue`, `brand-purple`, `brand-bg`).
- **Routing:** React Router v7 (`react-router-dom`).
- **Data Fetching:** Axios.
- **Charting & Viz:** Recharts + Lucide React icons.

---

## 🚀 How to Run Locally

Because of the decoupled architecture, you must run the **backend server** and **frontend server** in two separate terminal windows.

### Step 1: Start the FastAPI Backend
Ensure you are in the project root directory where the Python virtual environment is activated.

```bash
# Navigate to project root
cd /path/to/mindscale_v3

# Add the root directory to your PYTHONPATH so imports work correctly
export PYTHONPATH=$(pwd):$PYTHONPATH

# Ensure your Gemini API Key is set (or rely on the fallback block in the code)
export GEMINI_API_KEY="your_api_key_here"

# Start the uvicorn server on port 8000
uvicorn api.main:app --reload --port 8000
```
*The backend API and interactive Swagger documentation will be available at `http://localhost:8000/docs`.*

### Step 2: Start the React Frontend
Open a new terminal session and navigate to the frontend folder.

```bash
# Navigate to the frontend directory
cd /path/to/mindscale_v3/frontend

# Install node modules (if you haven't already)
npm install

# Start the Vite development server
npm run dev
```
*The frontend application will be available at `http://localhost:5173` (or whichever port Vite allocates).*

---

## 📁 Project Structure
```text
mindscale_v3/
│
├── api/                   # REST API logic
│   ├── main.py            # FastAPI Entrypoint
│   └── routers/           # Endpoint controllers (auth, dashboard, chatbot, goals, etc.)
│
├── frontend/              # The React Web Application
│   ├── src/
│   │   ├── pages/         # React Components (Login, Dashboard, Journal, Voice, Facial, etc.)
│   │   ├── context/       # React Context Providers (AuthContext.tsx)
│   │   ├── services/      # Axios API definitions
│   │   ├── App.tsx        # Router Definitions
│   │   └── index.css      # Core Tailwind CSS configuration
│
├── database/              # SQLite DB logic and interactions
├── emotion_engine/        # Acoustic emotion ML processing
├── nlp_engine/            # NLP text evaluation algorithms
├── questionnaire_engine/  # Clinical scoring logic
├── utils/                 # Scoring and Goal calculation services
│
├── requirements.txt       # Python dependencies
└── README.md              # Project documentation
```

## 🔐 Authentication & Setup
The application requires users to exist in the local SQLite database (`MindScale.db`).
- **Sign Up / Log In**: The React frontend features a fully integrated Auth flow. You can smoothly toggle between creating a new account or logging into an existing one.
- **Demo Mode**: For quick testing without registering, click the "Use Demo Login" button on the login screen. It will securely attempt to authenticate the `demo@mindscale.ai` user.

---
*Developed as part of the MindScale AI modern refactor.*
