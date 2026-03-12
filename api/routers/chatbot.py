from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import google.generativeai as genai
import os
import json

router = APIRouter()

class CheckinRequest(BaseModel):
    z_score: float
    vocal_pitch: float

@router.post("/generate-checkin")
def generate_checkin(req: CheckinRequest):
    # Using the provided Gemini API key
    api_key = os.getenv("GEMINI_API_KEY", "AIzaSyAJmQWNovav-PtgG4Uh6ut6cV4u1A6hiNE")
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not configured in environment.")
        
    genai.configure(api_key=api_key)
    # Using Gemini 2.5 Flash as supported by the provided API Key
    model = genai.GenerativeModel('gemini-2.5-flash')
    
    prompt = f"""
    You are a supportive, conversational mental health chatbot companion.
    The user's recent vocal metrics are:
    - Z-score: {req.z_score}
    - Vocal Pitch: {req.vocal_pitch} Hz

    Generate 3 unique, casual questions tailored to these metrics.
    For example, if the Z-score indicates agitation or high stress, focus the questions on calmness, grounding, or focus.
    If the metrics indicate lethargy, ask questions related to energy or gentle activity.

    You must return your response ONLY as a valid JSON object matching this exact structure:
    {{
        "questions": ["Question 1?", "Question 2?", "Question 3?"],
        "context": "string (e.g., 'anxiety_check', 'fatigue_check', 'baseline_check')"
    }}
    Do not include markdown blocks like ```json or any other text.
    """
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Safe JSON cleanup in case Gemini returns markdown wrapping
        if text.startswith("```json"):
            text = text[7:-3].strip()
        elif text.startswith("```"):
            text = text[3:-3].strip()
            
        result = json.loads(text)
        return result
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse Gemini API response as JSON")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
