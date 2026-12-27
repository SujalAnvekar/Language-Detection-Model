from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
import pickle


# ---------------- INITIALIZE FASTAPI ----------------

app = FastAPI(
    title="Language Detection API",
    description="Machine Learning API for multilingual language detection",
    version="1.0.0"
)


# ---------------- CORS CONFIGURATION ----------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ---------------- LOAD MACHINE LEARNING MODEL ----------------

BASE_DIR = Path(__file__).resolve().parent


with open(BASE_DIR / "model.pkl", "rb") as f:
    model = pickle.load(f)

with open(BASE_DIR / "cv.pkl", "rb") as f:
    cv = pickle.load(f)


# ---------------- REQUEST SCHEMA ----------------

class TextInput(BaseModel):
    text: str


# ---------------- HOME ROUTE ----------------

@app.get("/")
def home():

    return {
        "message": "Language Detection API is running",
        "status": "healthy"
    }


# ---------------- HEALTH CHECK ----------------

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": model is not None
    }


# ---------------- LANGUAGE PREDICTION ----------------

@app.post("/predict")
def predict_language(data: TextInput):

    text = data.text.strip()

    if not text:
        raise HTTPException(
            status_code=400,
            detail="Please enter some text."
        )

    # Convert text into numerical features
    features = cv.transform([text])

    # Check whether the text contains known vocabulary
    if features.nnz == 0:
        raise HTTPException(
            status_code=400,
            detail="The model does not recognize this text."
        )

    # Get prediction probabilities
    probabilities = model.predict_proba(features)[0]

    # Get top 3 predictions
    top_indices = probabilities.argsort()[::-1][:3]

    results = []

    for index in top_indices:

        results.append({
            "language": str(model.classes_[index]),
            "confidence": round(float(probabilities[index]) * 100, 2)
        })

    return {
        "success": True,
        "predicted_language": results[0]["language"],
        "confidence": results[0]["confidence"],
        "top_predictions": results
    }