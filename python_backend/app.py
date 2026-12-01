"""
Nyay Mitra — Simple Python FastAPI NLP Backend (Optional Standalone Server)
Provides situation classification (/api/classify) and multilingual legal chat (/api/chat)
using the Google GenAI Python SDK and BNS/BNSS/BSA 2023 guidance rules.
"""

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from google import genai
from google.genai import types

app = FastAPI(title="Nyay Mitra Legal NLP API", version="1.0.0")

IS_HOSTED = bool(os.getenv("VERCEL")) or os.getenv("NODE_ENV") == "production"
ADMIN_EMAIL = (os.getenv("ADMIN_EMAIL") or ("" if IS_HOSTED else "admin@nyaymitra.in")).strip().lower()
ADMIN_PASSWORD = (os.getenv("ADMIN_PASSWORD") or ("" if IS_HOSTED else "nyayadmin2026")).strip()
ADMIN_SESSION_SECRET = os.getenv("ADMIN_SESSION_SECRET") or (
    "" if IS_HOSTED else hashlib.sha256(f"{ADMIN_EMAIL}:{ADMIN_PASSWORD}:nyay-mitra".encode()).hexdigest()
)
ADMIN_COOKIE_NAME = "nyay_admin_session"
ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7


def admin_login_is_configured():
    return bool(ADMIN_EMAIL and len(ADMIN_PASSWORD) >= (16 if IS_HOSTED else 1) and ADMIN_SESSION_SECRET)


def encode_base64url(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode("ascii").rstrip("=")


def sign_admin_token(email: str) -> str:
    now = int(time.time())
    payload = encode_base64url(
        json.dumps(
            {"email": email, "role": "admin", "iat": now, "exp": now + ADMIN_SESSION_SECONDS},
            separators=(",", ":"),
        ).encode("utf-8")
    )
    signature = encode_base64url(hmac.new(ADMIN_SESSION_SECRET.encode(), payload.encode(), hashlib.sha256).digest())
    return f"{payload}.{signature}"


def verify_admin_token(token: str | None):
    if not token or token.count(".") != 1 or not ADMIN_SESSION_SECRET:
        return None
    payload, supplied_signature = token.split(".", 1)
    expected_signature = encode_base64url(
        hmac.new(ADMIN_SESSION_SECRET.encode(), payload.encode(), hashlib.sha256).digest()
    )
    if not hmac.compare_digest(supplied_signature, expected_signature):
        return None
    try:
        padded_payload = payload + "=" * (-len(payload) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded_payload).decode("utf-8"))
        if (
            data.get("role") != "admin"
            or data.get("email", "").lower() != ADMIN_EMAIL
            or int(data.get("exp", 0)) <= int(time.time())
        ):
            return None
        return data
    except (ValueError, TypeError, json.JSONDecodeError):
        return None


def get_admin_for_request(request: Request):
    authorization = request.headers.get("authorization", "")
    bearer_token = authorization[7:].strip() if authorization.startswith("Bearer ") else ""
    return verify_admin_token(bearer_token or request.cookies.get(ADMIN_COOKIE_NAME))


def require_admin(request: Request):
    if not get_admin_for_request(request):
        raise HTTPException(status_code=403, detail="Forbidden: Admin authentication required.")


admin_cases: List[Dict[str, Any]] = [
    {
        "id": "admin-case-1",
        "caseNumber": "OD-2026-001",
        "title": "Domestic Violence & Maintenance Protection",
        "district": "Khordha (Bhubaneswar)",
        "courtHall": "Hall 1",
        "caseCategory": "Women Safety / DV",
        "urgencyLevel": "critical",
        "vulnerableGroup": "women",
        "durationMinutes": 30,
        "scheduledSlot": "10:30 AM - 11:00 AM",
        "status": "scheduled",
        "details": "Immediate protection order and interim maintenance application.",
        "createdAt": datetime.now(timezone.utc).isoformat(),
    },
    {
        "id": "admin-case-2",
        "caseNumber": "OD-2026-002",
        "title": "Unpaid Wages Recovery & Labour Dispute",
        "district": "Cuttack",
        "courtHall": "Hall 2",
        "caseCategory": "Labour & Wages",
        "urgencyLevel": "high",
        "vulnerableGroup": "general",
        "durationMinutes": 25,
        "scheduledSlot": "11:00 AM - 11:25 AM",
        "status": "scheduled",
        "details": "Two months withheld salary claim referred by DLSA Cuttack.",
        "createdAt": datetime.now(timezone.utc).isoformat(),
    },
]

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


@app.post("/api/admin/login")
async def admin_login(request: Request):
    if not admin_login_is_configured():
        raise HTTPException(
            status_code=503,
            detail="Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD (at least 16 characters in production), and ADMIN_SESSION_SECRET.",
        )

    body = await request.json()
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", "")).strip()
    email_matches = secrets.compare_digest(email, ADMIN_EMAIL)
    password_matches = secrets.compare_digest(password.encode(), ADMIN_PASSWORD.encode())
    if not email or not password or not email_matches or not password_matches:
        raise HTTPException(status_code=401, detail="Invalid admin email or password.")

    token = sign_admin_token(email)
    response = JSONResponse(
        {
            "token": token,
            "admin": {
                "uid": "admin-root",
                "email": email,
                "role": "admin",
                "displayName": "System Administrator",
            },
        }
    )
    response.set_cookie(
        ADMIN_COOKIE_NAME,
        token,
        max_age=ADMIN_SESSION_SECONDS,
        httponly=True,
        secure=IS_HOSTED,
        samesite="lax",
        path="/",
    )
    return response


@app.get("/api/admin/session")
def admin_session(request: Request):
    admin = get_admin_for_request(request)
    if not admin:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    return {
        "authenticated": True,
        "admin": {
            "uid": "admin-root",
            "email": admin["email"],
            "role": "admin",
            "displayName": "System Administrator",
        },
    }


@app.post("/api/admin/logout")
def admin_logout():
    response = JSONResponse({"ok": True})
    response.delete_cookie(ADMIN_COOKIE_NAME, path="/", httponly=True, secure=IS_HOSTED, samesite="lax")
    return response


@app.get("/api/admin/cases")
def list_admin_cases(request: Request):
    require_admin(request)
    return {"cases": admin_cases}


@app.post("/api/admin/cases", status_code=201)
async def create_admin_case(request: Request):
    require_admin(request)
    body = await request.json()
    title = str(body.get("title", "")).strip()
    if len(title) < 3:
        raise HTTPException(status_code=400, detail="Case title must be at least 3 characters.")

    urgency = body.get("urgencyLevel")
    vulnerable_group = body.get("vulnerableGroup")
    status = body.get("status")
    case_item = {
        "id": f"admin-gen-{uuid.uuid4().hex[:12]}",
        "caseNumber": str(body.get("caseNumber") or f"OD-LA-{1000 + int(time.time()) % 9000}"),
        "title": title,
        "district": str(body.get("district") or "Khordha (Bhubaneswar)"),
        "courtHall": str(body.get("courtHall") or "Pending Triage"),
        "caseCategory": str(body.get("caseCategory") or "Women Safety / DV"),
        "urgencyLevel": urgency if urgency in {"critical", "high", "standard"} else "high",
        "vulnerableGroup": vulnerable_group if vulnerable_group in {"women", "custody", "senior", "general"} else "general",
        "durationMinutes": max(5, min(180, int(body.get("durationMinutes") or 30))),
        "scheduledSlot": str(body.get("scheduledSlot") or "Pending"),
        "status": status if status in {"queued", "scheduled", "heard"} else "queued",
        "details": str(body.get("details") or "").strip(),
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    admin_cases.insert(0, case_item)
    return {"caseItem": case_item, "cases": admin_cases}


@app.patch("/api/admin/cases/{case_id}")
async def update_admin_case(case_id: str, request: Request):
    require_admin(request)
    body = await request.json()
    case_item = next((item for item in admin_cases if item["id"] == case_id), None)
    if case_item is None:
        raise HTTPException(status_code=404, detail="Case record not found.")
    string_fields = ("title", "district", "courtHall", "caseCategory", "urgencyLevel", "scheduledSlot", "status", "details")
    for field in string_fields:
        if field in body:
            case_item[field] = str(body[field]).strip() if field in {"title", "details"} else str(body[field])
    if "durationMinutes" in body:
        case_item["durationMinutes"] = int(body["durationMinutes"])
    return {"caseItem": case_item, "cases": admin_cases}


@app.put("/api/admin/cases/bulk-schedule")
async def bulk_schedule_admin_cases(request: Request):
    require_admin(request)
    body = await request.json()
    updates = body.get("cases", [])
    if not isinstance(updates, list):
        raise HTTPException(status_code=400, detail="Cases must be a list.")
    by_id = {item.get("id"): item for item in updates if isinstance(item, dict) and item.get("id")}
    for case_item in admin_cases:
        update = by_id.get(case_item["id"])
        if update:
            for field in ("courtHall", "scheduledSlot", "status"):
                if update.get(field) is not None:
                    case_item[field] = update[field]
    return {"cases": admin_cases}


@app.delete("/api/admin/cases/{case_id}")
def delete_admin_case(case_id: str, request: Request):
    require_admin(request)
    admin_cases[:] = [item for item in admin_cases if item["id"] != case_id]
    return {"cases": admin_cases}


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
