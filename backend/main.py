from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pypdf import PdfReader
from dotenv import load_dotenv
import tempfile
import os
import re
import json
import time
import google.generativeai as genai
from google.api_core import exceptions as google_exceptions

load_dotenv()

app = FastAPI(title="AI Interview Coach API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)


GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")


def get_gemini_model():
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not configured. Set it as environment variable.")
    return genai.GenerativeModel(GEMINI_MODEL)


def generate_with_retry(model, prompt, max_retries=2):
    """Call Gemini, automatically waiting and retrying once or twice if the
    free-tier rate limit is hit, so a normal user never sees a raw 429."""
    delay = 15
    for attempt in range(max_retries + 1):
        try:
            return model.generate_content(prompt)
        except google_exceptions.ResourceExhausted:
            if attempt == max_retries:
                raise HTTPException(
                    status_code=429,
                    detail="The AI is handling a lot of requests right now. Please wait a moment and try again.",
                )
            time.sleep(delay)
            delay *= 2


# ── Models ──────────────────────────────────────────────────────────────────

class GenerateQuestionsRequest(BaseModel):
    resume_text: str
    num_questions: int = 5
    focus_area: str = "general"  # general | technical | behavioral


class EvaluateAnswerRequest(BaseModel):
    question: str
    answer: str
    resume_text: str


class Question(BaseModel):
    id: int
    question: str
    category: str
    difficulty: str


# ── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/")
def home():
    return {"message": "AI Interview Coach API", "status": "running"}


def clean_resume_text(text: str) -> str:
    """Fix common pypdf extraction artifacts: icon-font ligatures and
    concatenated text (e.g. links/icons) that repeats back-to-back."""
    # normalize whitespace and stray pipe separators left by multi-column layouts
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"\s*\|\s*", " | ", text)

    # collapse a short chunk that repeats 3+ times back-to-back with no
    # separator (classic artifact from icon glyphs / duplicated link text)
    repeat_pattern = re.compile(r"(.{3,40}?)\1{2,}")

    def collapse_line(line: str) -> str:
        prev = None
        while prev != line:
            prev = line
            line = repeat_pattern.sub(r"\1", line)
        return line

    return "\n".join(collapse_line(line) for line in text.split("\n")).strip()


@app.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    """Parse resume PDF and extract text."""
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_path = temp_file.name

        reader = PdfReader(temp_path)
        resume_text = ""
        for page in reader.pages:
            text = page.extract_text()
            if text:
                resume_text += text + "\n"

        os.unlink(temp_path)

        resume_text = clean_resume_text(resume_text)

        if not resume_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from PDF. Try a text-based PDF.")

        return {
            "filename": file.filename,
            "resume_text": resume_text,
            "char_count": len(resume_text),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse PDF: {str(e)}")


@app.post("/generate-questions")
async def generate_questions(req: GenerateQuestionsRequest):
    """Generate interview questions from resume text using Gemini."""
    model = get_gemini_model()

    focus_instructions = {
        "general": "Mix of technical, behavioral, and role-fit questions",
        "technical": "Focus on technical skills, tools, and projects from the resume",
        "behavioral": "Focus on STAR-format behavioral questions based on experience",
    }

    prompt = f"""You are an expert technical interviewer. Analyze this resume and generate {req.num_questions} interview questions.

RESUME:
{req.resume_text[:3000]}

FOCUS: {focus_instructions.get(req.focus_area, focus_instructions['general'])}

Generate exactly {req.num_questions} questions. Return ONLY a JSON array with this exact structure:
[
  {{
    "id": 1,
    "question": "Your question here?",
    "category": "Technical|Behavioral|Experience|Problem-Solving",
    "difficulty": "Easy|Medium|Hard"
  }}
]

Make questions specific to THIS candidate's resume — reference their actual projects, skills, and experience. No generic questions."""

    try:
        response = generate_with_retry(model, prompt)
        text = response.text.strip()

        # Strip markdown code fences if present
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        text = text.strip()

        questions = json.loads(text)
        return {"questions": questions}
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse AI response. Try again.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")


@app.post("/evaluate-answer")
async def evaluate_answer(req: EvaluateAnswerRequest):
    """Evaluate a candidate's answer and provide scoring + feedback."""
    model = get_gemini_model()

    prompt = f"""You are an expert technical interviewer evaluating a candidate's answer.

RESUME CONTEXT:
{req.resume_text[:1500]}

INTERVIEW QUESTION:
{req.question}

CANDIDATE'S ANSWER:
{req.answer}

Evaluate this answer strictly. Return ONLY a JSON object with this exact structure:
{{
  "score": <integer 1-10>,
  "grade": "Excellent|Good|Average|Poor",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "ideal_answer_points": ["key point 1", "key point 2", "key point 3"],
  "detailed_feedback": "2-3 sentence detailed feedback paragraph"
}}

Be specific and constructive. Reference the candidate's actual resume experience where relevant."""

    try:
        response = generate_with_retry(model, prompt)
        text = response.text.strip()

        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        text = text.strip()

        evaluation = json.loads(text)
        return evaluation
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse AI response. Try again.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")


@app.post("/analyze-resume")
async def analyze_resume(req: GenerateQuestionsRequest):
    """Extract structured info from resume for display."""
    model = get_gemini_model()

    prompt = f"""Analyze this resume and extract key information. Return ONLY a JSON object:
{{
  "name": "Candidate name or 'Unknown'",
  "title": "Current/most recent job title",
  "skills": ["skill1", "skill2", "skill3", "skill4", "skill5"],
  "experience_years": <integer estimate>,
  "education": "Highest degree and field",
  "top_companies": ["company1", "company2"],
  "summary": "2-sentence professional summary of the candidate"
}}

RESUME:
{req.resume_text[:2000]}"""

    try:
        response = generate_with_retry(model, prompt)
        text = response.text.strip()

        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        text = text.strip()

        analysis = json.loads(text)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")