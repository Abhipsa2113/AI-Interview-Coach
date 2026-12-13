# 🎯 AI Interview Coach

A full-stack AI-powered interview prep tool. Upload your resume → get personalized questions → answer them → get scored with detailed feedback by Gemini AI.

```
Upload Resume → Parse PDF → Analyze Profile → Generate Questions → Answer → AI Scores → Dashboard
```

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite 5 |
| Styling | CSS-in-JS (no build step needed) |
| HTTP | Axios |
| Backend | FastAPI + Uvicorn |
| PDF Parsing | pypdf |
| AI | Google Gemini 1.5 Flash |

---

## Setup (5 minutes)

### 1. Get a Gemini API Key
Go to https://aistudio.google.com/app/apikey → Create API Key → Copy it.

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set your API key
# Windows:
set GEMINI_API_KEY=your_key_here
# Mac/Linux:
export GEMINI_API_KEY=your_key_here

# Start the server
uvicorn main:app --reload
# → Running at http://127.0.0.1:8000
```

### 3. Frontend Setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
# → Running at http://localhost:5173
```

### 4. Open your browser
Navigate to http://localhost:5173

---

## Features

### Step 1: Upload Resume
- Drag & drop or click to upload PDF
- FastAPI parses PDF text with pypdf
- Gemini analyzes and extracts: name, title, skills, experience, education

### Step 2: Configure Interview
- See your parsed candidate profile
- Choose number of questions (3, 5, 8, or 10)
- Choose focus: Balanced / Technical / Behavioral

### Step 3: Interview Session
- Questions generated specifically from YOUR resume
- Progress bar and question tracking
- Type your answer in the textarea
- Click "Evaluate" → Gemini scores it 1–10
- See: score, grade, strengths, improvements, ideal answer points

### Step 4: Results Dashboard
- Overall average score
- Best/lowest scores
- Performance breakdown by question category
- Expandable per-question review

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Health check |
| POST | `/upload` | Upload PDF, returns resume text |
| POST | `/analyze-resume` | Extracts structured profile from resume |
| POST | `/generate-questions` | Generates tailored interview questions |
| POST | `/evaluate-answer` | Scores and gives feedback on an answer |

---

## Project Structure

```
ai-interview-coach/
├── backend/
│   ├── main.py              # FastAPI app + all endpoints
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment variable template
└── frontend/
    ├── src/
    │   ├── App.jsx           # Root — manages all 4 steps
    │   ├── components/
    │   │   ├── UploadStep.jsx        # PDF upload UI
    │   │   ├── ResumePreviewStep.jsx # Profile display + config
    │   │   ├── InterviewStep.jsx     # Q&A + evaluation
    │   │   └── ResultsStep.jsx       # Score dashboard
    │   ├── utils/
    │   │   └── api.js        # All Axios API calls
    │   └── index.css         # Global CSS variables
    ├── index.html
    └── package.json
```

---

## Version Roadmap

- **v1 (this)** — Core interview flow with PDF parsing + Gemini
- **v2** — JWT Auth, PostgreSQL, save interview history
- **v3** — Voice answers with Speech-to-Text
- **v4** — RAG with LangChain + ChromaDB for company-specific prep
- **v5** — Azure deployment (App Service + PostgreSQL + Vercel)
