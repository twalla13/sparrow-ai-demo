#Build the FAST API app + endpoints
#Create the FastAPI server, create a DB dependency that opens/closes a database session for each request, and define the API endpoints for submitting swing data and retrieving feedback.
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session

from database import Base, engine, SessionLocal
import models
import schemas
import os
from dotenv import load_dotenv
from huggingface_hub import InferenceClient

#Add CORS to fastapi backend to allow requests from the frontend
from fastapi.middleware.cors import CORSMiddleware

import logging

load_dotenv()

# basic logging so errors show clearly in the terminal
logging.basicConfig(level=logging.INFO)


hf_key = os.getenv("HF_API_KEY")
HF_MODEL = os.getenv("HF_MODEL", "HuggingFaceH4/zephyr-7b-beta")

if not hf_key:
    logging.warning("HF_API_KEY is not set. /analyze will use a mock response until you add it to backend/.env and restart uvicorn.")
    hf_client = None
else:
    hf_client = InferenceClient(model=HF_MODEL, token=hf_key)
    logging.info(f"Using Hugging Face model: {HF_MODEL}")

# 1) Create DB tables if they don't exist yet
Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # In production, specify your frontend URL here
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

# 2) Dependency: give each request its own DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 3) 
# To do: replace this with a real AI model that generates feedback based on the input swing data. For now, it just returns a static feedback message that includes the input text.
def generate_feedback(text: str) -> str:
    if hf_client is None:
        return (
            "- Likely cause: Your description suggests an inconsistent face/path relationship.\n"
            "- One cue: Slow your tempo and feel the clubface squaring earlier.\n"
            "- One drill: Half-swings focusing on face control (pause at the top, then smooth through)."
        )
    try:
        out = hf_client.chat_completion(
            messages=[
                {"role": "system", "content": "You are an AI golf coach. Give practical feedback based ONLY on the user's description. Output format (exactly):\n- Likely cause: ...\n- One cue: ...\n- One drill: ..."},
                {"role": "user", "content": text},
            ],
            max_tokens=180,
            temperature=0.4,
            top_p=0.9,
        )

        return out.choices[0].message.content.strip()
    except Exception as e:
        logging.exception("Hugging Face call failed")
        raise HTTPException(status_code=500, detail=f"Hugging Face call failed: {e}")

# 4) POST /analyze: accept input, generate feedback, save to DB, return saved row
@app.post("/analyze", response_model=schemas.FeedbackResponse)
def analyze(payload: schemas.FeedbackCreate, db: Session = Depends(get_db)):
    feedback_text = generate_feedback(payload.input_text.strip())

    row = models.SwingFeedback(
        input_text=payload.input_text,
        feedback_text=feedback_text
    )

    db.add(row)
    db.commit()
    db.refresh(row)  # pull DB-generated fields (id, created_at)

    return row

# 5) GET /history: return prior saved rows newest-first
@app.get("/history", response_model=list[schemas.FeedbackResponse])
def history(db: Session = Depends(get_db)):
    return (
        db.query(models.SwingFeedback)
        .order_by(models.SwingFeedback.created_at.desc())
        .all()
    )