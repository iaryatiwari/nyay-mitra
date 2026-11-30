"""
Nyay Mitra — Simple Python FastAPI NLP Backend (Optional Standalone Server)
Provides situation classification (/api/classify) and multilingual legal chat (/api/chat)
using the Google GenAI Python SDK and BNS/BNSS/BSA 2023 guidance rules.
"""

import os
from typing import List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types

app = FastAPI(title="Nyay Mitra Legal NLP API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

PRIMARY_MODEL = "gemini-4-hydrogen"
FALLBACK_MODEL = "gemini-3.1-flash-lite"

SYSTEM_PROMPT = """You are Nyay Mitra, an AI-powered Indian Legal Assistance Agent.
Help Indian citizens in English, Hinglish, and all 22 Eighth Schedule languages.
Always follow this 5-part format:
1. Understanding of the situation
2. Relevant laws and possible sections (Constitution of India Articles 14, 15, 21, 22, 32, 39A, 226; BNS 2023; BNSS 2023; BSA 2023; IT Act 2000; Consumer Protection Act 2019; DV Act 2005; POSH Act 2013; Transfer of Property Act 1882; Code on Wages 2019)
3. Explanation in simple language
4. Recommended next steps (Zero FIR, BNSS 173(4)/175(3), 1930, CEIR, 15100 NALSA/DLSA, 112)
5. Official sources and legal disclaimer
Never confuse old IPC/CrPC/Evidence Act numbers with BNS/BNSS/BSA 2023, and never invent facts, sections, or citations."""


class ClassifyRequest(BaseModel):
    situation: str
    language: str = "auto"
    district: str = "Khordha (Bhubaneswar)"


class ChatMessage(BaseModel):
    role: str
    text: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    language: str = "auto"
    district: str = "Khordha (Bhubaneswar)"


def get_client():
    # ADD YOUR GEMINI API KEY in a local .env file or environment variable named GEMINI_API_KEY
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY environment variable is missing.",
        )
    return genai.Client(api_key=api_key)


def call_gemini(client, contents: str, config: types.GenerateContentConfig):
    for model_name in (PRIMARY_MODEL, FALLBACK_MODEL):
        try:
            return client.models.generate_content(
                model=model_name,
                contents=contents,
                config=config,
            )
        except Exception as exc:
            last_error = exc
    raise HTTPException(status_code=502, detail=f"AI request failed: {last_error}")


@app.post("/api/classify")
def classify_situation(payload: ClassifyRequest):
    if not payload.situation.strip():
        raise HTTPException(status_code=400, detail="Please describe the legal situation.")

    client = get_client()
    prompt = (
        f"Classify this Indian citizen legal situation and list applicable BNS/BNSS/BSA or civil laws.\n"
        f"District: {payload.district}\nLanguage: {payload.language}\n"
        f"Situation: {payload.situation}"
    )

    response = call_gemini(
        client,
        prompt,
        types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
        ),
    )
    return {"classification": response.text}


@app.post("/api/chat")
def legal_chat(payload: ChatRequest):
    if not payload.messages:
        raise HTTPException(status_code=400, detail="Messages list cannot be empty.")

    client = get_client()
    transcript = "\n".join(
        f"{'Citizen' if m.role == 'user' else 'Nyay Mitra'}: {m.text}"
        for m in payload.messages[-10:]
    )

    response = call_gemini(
        client,
        transcript,
        types.GenerateContentConfig(
            system_instruction=f"{SYSTEM_PROMPT}\nRespond in language: {payload.language}. District: {payload.district}."
        ),
    )
    return {"reply": response.text}
