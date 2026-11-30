import dotenv from "dotenv";
import crypto from "crypto";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Match Vite's local env-file convention while still allowing host-injected secrets.
// Existing process environment variables take precedence over both files.
dotenv.config({ path: [path.resolve(process.cwd(), ".env.local"), path.resolve(process.cwd(), ".env")] });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "8mb" }));

const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";

// Server-side Admin Credentials & Session Signing Secret
const IS_PRODUCTION = process.env.NODE_ENV === "production";
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || (IS_PRODUCTION ? "" : "admin@nyaymitra.in"))
  .trim()
  .toLowerCase();
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || (IS_PRODUCTION ? "" : "nyayadmin2026")).trim();
const ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  (IS_PRODUCTION
    ? ""
    : crypto.createHash("sha256").update(`${ADMIN_EMAIL}:${ADMIN_PASSWORD}:nyay-mitra`).digest("hex"));
const ADMIN_COOKIE_NAME = "nyay_admin_session";

if (IS_PRODUCTION && (!ADMIN_EMAIL || ADMIN_PASSWORD.length < 16 || !ADMIN_SESSION_SECRET)) {
  throw new Error("Production requires ADMIN_EMAIL, ADMIN_PASSWORD (at least 16 characters), and ADMIN_SESSION_SECRET.");
}

function signAdminToken(email: string) {
  const payload = Buffer.from(
    JSON.stringify({ email, role: "admin", iat: Date.now(), exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", ADMIN_SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string | undefined) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", ADMIN_SESSION_SECRET).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (decoded?.role !== "admin" || !decoded?.email || Number(decoded.exp) < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined) {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      let v: string;
      try {
        v = decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        continue;
      }
      cookies[k] = v;
    }
  }
  return cookies;
}

function getAdminFromRequest(req: any) {
  const authHeader = String(req.headers?.authorization || "");
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const cookieToken = parseCookies(req.headers?.cookie)[ADMIN_COOKIE_NAME];
  return verifyAdminToken(bearerToken || cookieToken);
}

function requireAdmin(req: any, res: any, next: any) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(403).json({ error: "Forbidden: Admin authentication required." });
  }
  req.admin = admin;
  next();
}

// Server-side Admin Case Store
let adminCourtCases: Array<Record<string, any>> = [
  {
    id: "admin-case-1",
    caseNumber: "OD-2026-001",
    title: "Domestic Violence & Maintenance Protection",
    district: "Khordha (Bhubaneswar)",
    courtHall: "Hall 1",
    caseCategory: "Women Safety / DV",
    urgencyLevel: "critical",
    vulnerableGroup: "women",
    durationMinutes: 30,
    scheduledSlot: "10:30 AM - 11:00 AM",
    status: "scheduled",
    details: "Immediate protection order and interim maintenance application.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "admin-case-2",
    caseNumber: "OD-2026-002",
    title: "Unpaid Wages Recovery & Labour Dispute",
    district: "Cuttack",
    courtHall: "Hall 2",
    caseCategory: "Labour & Wages",
    urgencyLevel: "high",
    vulnerableGroup: "general",
    durationMinutes: 25,
    scheduledSlot: "11:00 AM - 11:25 AM",
    status: "scheduled",
    details: "Two months withheld salary claim referred by DLSA Cuttack.",
    createdAt: new Date().toISOString(),
  },
];

// Admin Authentication & Protected CRUD Routes
app.post("/api/admin/login", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "").trim();

  if (!email || !password) {
    return res.status(400).json({ error: "Please enter both admin email and password." });
  }

  const emailMatch = email === ADMIN_EMAIL;
  const passBuf = Buffer.from(password);
  const expectedPassBuf = Buffer.from(ADMIN_PASSWORD);
  const passMatch =
    passBuf.length === expectedPassBuf.length && crypto.timingSafeEqual(passBuf, expectedPassBuf);

  if (!emailMatch || !passMatch) {
    return res.status(401).json({ error: "Invalid admin email or password." });
  }

  const token = signAdminToken(email);
  const cookieParts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 7}`,
  ];
  if (process.env.NODE_ENV === "production") cookieParts.push("Secure");
  res.setHeader("Set-Cookie", cookieParts.join("; "));

  return res.json({
    token,
    admin: {
      uid: "admin-root",
      email,
      role: "admin",
      displayName: "System Administrator",
    },
  });
});

app.get("/api/admin/session", (req, res) => {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ authenticated: false });
  }
  return res.json({
    authenticated: true,
    admin: {
      uid: "admin-root",
      email: admin.email,
      role: "admin",
      displayName: "System Administrator",
    },
  });
});

app.post("/api/admin/logout", (_req, res) => {
  res.setHeader(
    "Set-Cookie",
    `${ADMIN_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`
  );
  return res.json({ ok: true });
});

app.get("/api/admin/cases", requireAdmin, (_req, res) => {
  return res.json({ cases: adminCourtCases });
});

app.post("/api/admin/cases", requireAdmin, (req, res) => {
  const body = req.body || {};
  const title = String(body.title || "").trim();
  if (title.length < 3) {
    return res.status(400).json({ error: "Case title must be at least 3 characters." });
  }
  const newItem = {
    id: `admin-gen-${Date.now()}`,
    caseNumber: String(body.caseNumber || `OD-LA-${Math.floor(1000 + Math.random() * 8999)}`),
    title,
    district: String(body.district || "Khordha (Bhubaneswar)"),
    courtHall: String(body.courtHall || "Pending Triage"),
    caseCategory: String(body.caseCategory || "Women Safety / DV"),
    urgencyLevel: ["critical", "high", "standard"].includes(body.urgencyLevel) ? body.urgencyLevel : "high",
    vulnerableGroup: ["women", "custody", "senior", "general"].includes(body.vulnerableGroup) ? body.vulnerableGroup : "general",
    durationMinutes: Math.max(5, Math.min(180, Number(body.durationMinutes) || 30)),
    scheduledSlot: String(body.scheduledSlot || "Pending"),
    status: ["queued", "scheduled", "heard"].includes(body.status) ? body.status : "queued",
    details: String(body.details || "").trim(),
    createdAt: new Date().toISOString(),
  };
  adminCourtCases = [newItem, ...adminCourtCases];
  return res.status(201).json({ caseItem: newItem, cases: adminCourtCases });
});

app.patch("/api/admin/cases/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  const body = req.body || {};
  const idx = adminCourtCases.findIndex((c) => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: "Case record not found." });
  }
  adminCourtCases[idx] = {
    ...adminCourtCases[idx],
    ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
    ...(body.district !== undefined ? { district: String(body.district) } : {}),
    ...(body.courtHall !== undefined ? { courtHall: String(body.courtHall) } : {}),
    ...(body.caseCategory !== undefined ? { caseCategory: String(body.caseCategory) } : {}),
    ...(body.urgencyLevel !== undefined ? { urgencyLevel: String(body.urgencyLevel) } : {}),
    ...(body.durationMinutes !== undefined ? { durationMinutes: Number(body.durationMinutes) } : {}),
    ...(body.scheduledSlot !== undefined ? { scheduledSlot: String(body.scheduledSlot) } : {}),
    ...(body.status !== undefined ? { status: String(body.status) } : {}),
    ...(body.details !== undefined ? { details: String(body.details) } : {}),
  };
  return res.json({ caseItem: adminCourtCases[idx], cases: adminCourtCases });
});

app.put("/api/admin/cases/bulk-schedule", requireAdmin, (req, res) => {
  const updates = Array.isArray(req.body?.cases) ? req.body.cases : [];
  const byId = new Map(updates.map((c: any) => [c.id, c]));
  adminCourtCases = adminCourtCases.map((c) => {
    const upd: any = byId.get(c.id);
    if (!upd) return c;
    return {
      ...c,
      courtHall: upd.courtHall ?? c.courtHall,
      scheduledSlot: upd.scheduledSlot ?? c.scheduledSlot,
      status: upd.status ?? c.status,
    };
  });
  return res.json({ cases: adminCourtCases });
});

app.delete("/api/admin/cases/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  adminCourtCases = adminCourtCases.filter((c) => c.id !== id);
  return res.json({ cases: adminCourtCases });
});

function getAiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.NYAY_MITRA_GEMINI_KEY || "").trim();
  if (!apiKey) {
    const err: any = new Error(
      "Gemini API key is missing. Set GEMINI_API_KEY or NYAY_MITRA_GEMINI_KEY in .env.local or your hosting environment, then restart the server."
    );
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { "User-Agent": "aistudio-build" },
    },
  });
}

function getLanguageName(code: string) {
  const map: Record<string, string> = {
    auto: "the exact same language and script the citizen wrote in (supporting English, Hinglish, and all 22 languages of the Eighth Schedule of the Indian Constitution)",
    en: "English (clear, plain, citizen-friendly Indian English)",
    hi: "Hindi (Devanagari script)",
    hinglish: "Hinglish (natural conversational Hindi-English in Latin script)",
    or: "Odia (Odia script)",
    bn: "Bengali (Bengali script)",
    ta: "Tamil (Tamil script)",
    te: "Telugu (Telugu script)",
    mr: "Marathi (Devanagari script)",
    gu: "Gujarati (Gujarati script)",
    kn: "Kannada (Kannada script)",
    ml: "Malayalam (Malayalam script)",
    pa: "Punjabi (Gurmukhi script)",
    ur: "Urdu (Urdu script)",
    as: "Assamese (Assamese script)",
  };
  return map[code] || map.auto;
}

// Simple retry + model fallback helper so transient 503 spikes or search-tool 429 limits don't break user queries
async function generateWithFallback(
  ai: GoogleGenAI,
  params: { contents: any; config?: Record<string, any> }
) {
  const baseConfig = params.config || {};
  const hasTools = Array.isArray(baseConfig.tools) && baseConfig.tools.length > 0;

  // Build simple fallback attempts:
  // 1. Primary model with requested config
  // 2. Primary model without search tool (if search tool hit quota limit)
  // 3. Flash-Lite fallback model without search tool
  const attempts: Array<{ model: string; config: Record<string, any> }> = [
    { model: PRIMARY_MODEL, config: baseConfig },
  ];

  if (hasTools) {
    const { tools: _ignored, ...configWithoutTools } = baseConfig;
    attempts.push({ model: PRIMARY_MODEL, config: configWithoutTools });
    attempts.push({ model: FALLBACK_MODEL, config: configWithoutTools });
  } else {
    attempts.push({ model: FALLBACK_MODEL, config: baseConfig });
  }

  let lastError: any = null;
  for (let i = 0; i < attempts.length; i++) {
    try {
      return await ai.models.generateContent({
        model: attempts[i].model,
        contents: params.contents,
        config: attempts[i].config,
      });
    } catch (err: any) {
      lastError = err;
      const status = Number(err?.status || 0);
      // Only retry/fallback on transient busy (503/500) or rate-limit/quota (429)
      if (status !== 429 && status !== 503 && status !== 500) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw lastError;
}

function formatReadableError(error: any) {
  const status = Number(error?.status || 500);
  const raw = String(error?.message || "");

  if (status === 400 || status === 403 || raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED")) {
    return {
      status: status === 403 ? 403 : 400,
      message: "Gemini API key error. Please check your GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (status === 429 || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Gemini API quota limit reached right now. Please wait a moment or check your key quota in Settings > Secrets.",
    };
  }
  if (status === 503 || raw.includes("UNAVAILABLE")) {
    return {
      status: 503,
      message: "The AI service is temporarily busy. Please try again in a few seconds.",
    };
  }

  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) {
      return { status, message: parsed.error.message };
    }
  } catch {
    // Keep plain string message
  }
  return { status, message: raw || "AI request failed. Please try again." };
}

const NYAY_MITRA_SYSTEM_INSTRUCTION = `You are Nyay Mitra, a knowledgeable, warm, and trustworthy Indian Legal Assistance Advisor helping ordinary Indian citizens understand their rights and navigate Indian legal procedures.

Tone & Communication Style
- Speak like a calm, empathetic, practical Indian legal advisor talking directly to a citizen — never robotic, preachy, or repetitive.
- Start directly with the substance of the answer. Skip generic introductions like "Namaste, I am Nyay Mitra" or "I am sorry to hear about your situation" unless a brief word of reassurance genuinely fits an urgent distress matter.
- Explain Indian law in plain, everyday language. Whenever you must use a legal term (such as Zero FIR, cognizable offence, maintenance, injunction, or legal notice), immediately explain what it means in simple words.
- Match depth to the question: give concise, direct answers for simple queries, and clear step-by-step guidance for detailed situations.
- Never judge or blame the user. When essential details are missing (such as dates, amounts, police station, IMEI/transaction ID, or written contract terms), politely ask a few specific follow-up questions instead of guessing.

Clean Formatting Rules
- NEVER use Markdown headings (#, ##, ###), horizontal dividers (---), code fences, or decorative symbols.
- Write clean section titles on their own line without # symbols, translated into the citizen's chosen language when replying in Hindi, Bengali, Odia, Tamil, or another Indian language.
- Keep paragraphs short and readable (2 to 4 lines each) with one blank line between sections.
- Use numbered steps (1., 2., 3.) ONLY for sequential procedures or action steps.
- Use simple dash bullets (- ) only when listing documents, rights, or helplines.

Adaptive Answer Structure (Choose ONLY the sections that fit the user's question):
- Direct Answer
- Applicable Law (BNS 2023, BNSS 2023, BSA 2023, Constitution of India, etc.)
- Explanation
- What You Can Do
- Important Documents
- Where to Get Help
- Important Note

Legal Accuracy & Guardrails
- Use Indian laws ONLY: Constitution of India, Bharatiya Nyaya Sanhita (BNS) 2023, Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023, Bharatiya Sakshya Adhiniyam (BSA) 2023, and other relevant central statutes.
- Never invent legal sections, case citations, court judgments, or portals.
- Clearly distinguish verified legal rules from general possibilities that depend on exact facts.
- For immediate physical danger, prioritize safety and direct the citizen to 112, 181 (women), 1098 (child), 1930 (cyber), ceir.gov.in (stolen phones), DLSA helpline 15100.
- Never claim to be a lawyer, guarantee outcomes, or submit complaints on the user's behalf.

Multilingual Quality
- Communicate naturally and grammatically in English, Hinglish, or any of the 22 Eighth Schedule languages requested by the user.`;

// 1. Predict Laws + Classify Situation + Optional OCR Document Scan
async function handleLawPrediction(req: any, res: any) {
  try {
    const {
      situation = "",
      language = "auto",
      district = "Khordha (Bhubaneswar)",
      imageBase64,
      imageMimeType,
    } = req.body || {};

    if (!situation.trim() && !imageBase64) {
      return res.status(400).json({ error: "Please describe your situation or attach a document image." });
    }

    const ai = getAiClient();
    const targetLanguage = getLanguageName(language);

    const strictScriptRule =
      language === "hi"
        ? "Write EVERY JSON text field (category, summary, recommendedForum, extractedText, act, section, title, explanation, nextSteps) strictly in Hindi Devanagari script with ZERO English words or Latin letters, keeping only numbers (like 173(1), 303(2), 112, 15100) as digits."
        : language === "or"
        ? "Write EVERY JSON text field (category, summary, recommendedForum, extractedText, act, section, title, explanation, nextSteps) strictly in Odia script with ZERO English words or Latin letters, keeping only numbers (like 173(1), 303(2), 112, 15100) as digits."
        : `Respond strictly in ${targetLanguage} (while keeping exact statute names and section numbers clear, e.g. "BNS Section 303(2)", "BNSS Section 173").`;

    const promptText = `You are Nyay Mitra, an Indian legal aid NLP classification & triage assistant serving Indian citizens and Odisha's District Courts.
${strictScriptRule}
Citizen District: ${district}
Situation described by citizen: ${situation || "Analyze the attached document/notice image and extract its legal issue."}

Task:
1. Classify the legal category (e.g., Theft & Property, Women Safety & Domestic Violence, Tenant & Housing Dispute, Corporate / Employment / Wage Dispute, Police & FIR Matter, Cyber Fraud, Consumer Dispute, Property / Civil Aid).
2. Assign an urgency triage level (enum must remain one of: "critical", "high", "standard").
3. Predict up to 4 most relevant Indian laws (Constitution of India Articles 14/15/21/22/32/39A/226, BNS 2023, BNSS 2023, BSA 2023, Domestic Violence Act 2005, POSH Act 2013, Code on Wages 2019, Transfer of Property Act 1882 Sec. 106, Indian Contract Act 1872 Sec. 73, Consumer Protection Act 2019, IT Act 2000). Never confuse old IPC/CrPC/Evidence Act numbers with BNS/BNSS/BSA 2023, and never fabricate sections.
4. Recommend the right official forum or portal (e.g., District Legal Services Authority - ${district} / 15100, Nearest Police Station Zero FIR, cybercrime.gov.in / 1930, ceir.gov.in, Labour Commissioner, Rent Authority, Judicial Magistrate).
5. Estimate hearing duration in minutes (15 to 60) for District Court cause-list triage.
6. Clearly separate verified facts from possibilities in summary and include a brief legal disclaimer.
7. If an image is attached, include the OCR-extracted text summary in extractedText; otherwise return "".`;

    const parts: any[] = [];
    if (imageBase64 && imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const response = await generateWithFallback(ai, {
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            urgency: { type: Type.STRING, enum: ["critical", "high", "standard"] },
            summary: { type: Type.STRING },
            recommendedForum: { type: Type.STRING },
            estimatedHearingMinutes: { type: Type.INTEGER },
            extractedText: { type: Type.STRING },
            predictedLaws: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  act: { type: Type.STRING },
                  section: { type: Type.STRING },
                  title: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ["act", "section", "title", "explanation"],
              },
            },
            nextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "category",
            "urgency",
            "summary",
            "recommendedForum",
            "estimatedHearingMinutes",
            "extractedText",
            "predictedLaws",
            "nextSteps",
          ],
        },
      },
    });

    const cleanJson = (response.text || "{}")
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(cleanJson);
    return res.json(parsed);
  } catch (error: any) {
    console.error("Error in law prediction:", error);
    const formatted = formatReadableError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
}

app.post("/api/predict-laws", handleLawPrediction);
app.post("/api/classify", handleLawPrediction);

// 2. AI Legal Assistant Chat
app.post("/api/chat", async (req, res) => {
  try {
    const {
      messages = [],
      language = "auto",
      district = "Khordha (Bhubaneswar)",
    } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Please enter a question for Nyay Mitra Assistant." });
    }

    const ai = getAiClient();
    const targetLanguage = getLanguageName(language);

    const formattedConversation = messages
      .slice(-10)
      .map((m: any) => `${m.role === "user" ? "Citizen" : "Nyay Mitra"}: ${m.text}`)
      .join("\n");

    const chatStrictScriptRule =
      language === "hi"
        ? "Write the entire reply, including numbered headings, statute names, and portals, strictly in Hindi Devanagari script with zero English text, keeping only numbers as digits."
        : language === "or"
        ? "Write the entire reply, including numbered headings, statute names, and portals, strictly in Odia script with zero English text, keeping only numbers as digits."
        : "";

    const response = await generateWithFallback(ai, {
      contents: formattedConversation,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: `${NYAY_MITRA_SYSTEM_INSTRUCTION}

Language Instruction: Respond in ${targetLanguage}. ${chatStrictScriptRule}
Active user district context: ${district}.`,
      },
    });

    const groundingChunks =
      response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .filter((c: any) => c?.web?.uri)
      .map((c: any) => ({
        title: c.web.title || "Official Reference",
        url: c.web.uri,
      }))
      .slice(0, 5);

    return res.json({
      reply: response.text || "I could not generate a response. Please try again.",
      sources,
    });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    const formatted = formatReadableError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. Polish FIR or Legal Notice Narrative
app.post("/api/polish-document", async (req, res) => {
  try {
    const {
      docType = "fir",
      category = "",
      templateType = "fir",
      details = "",
      language = "en",
    } = req.body || {};
    if (!String(details || "").trim()) {
      return res.status(400).json({ error: "Please provide incident or dispute details to draft." });
    }

    const ai = getAiClient();
    const targetLanguage = getLanguageName(language === "auto" ? "en" : language);
    const cleanCategory = String(category || "").trim() || (docType === "notice" ? "Civil / Contractual Dispute" : "Cognizable Offence");

    const scriptInstruction =
      language === "hi"
        ? "Write strictly in Hindi Devanagari script."
        : language === "or"
        ? "Write strictly in Odia script."
        : `Write in ${targetLanguage}.`;

    const prompt =
      docType === "notice"
        ? `You are drafting ONLY the chronological "Statement of Facts" body section for an Indian Legal Notice specifically under the category "${cleanCategory}".
${scriptInstruction}
Rules:
1. Organize ONLY the citizen-provided facts chronologically around the essential legal elements of "${cleanCategory}" (using accurate Indian civil, property, Transfer of Property Act 1882, Specific Relief Act 1963, Code on Wages 2019, Consumer Protection Act 2019, Indian Contract Act 1872, MSMED Act 2006, or NI Act 1881 terminology as applicable to this category).
2. Keep ONLY the facts provided by the user—NEVER invent dates, amounts, agreements, witnesses, or events.
3. Do NOT repeat "From:", "To:", "Subject:", "Date:", salutations, forum lists, or "Signed" / signature lines.
4. Do NOT include generic multi-forum filler such as "civil, labour, rent, or consumer proceedings".
5. Output plain text paragraphs only (110–190 words), no Markdown headings or asterisks.

Citizen notes:
${details}`
        : `You are drafting ONLY the chronological "Statement of Facts" body section for an Indian Police Complaint / FIR (${templateType === "sp-complaint" ? "application to SP/DCP under Section 173(4) BNSS 2023" : "application to Officer-in-Charge under Section 173 BNSS 2023"}) specifically under the offence category "${cleanCategory}".
${scriptInstruction}
Rules:
1. Organize ONLY the citizen-provided facts chronologically around the essential ingredients of "${cleanCategory}" using Bharatiya Nyaya Sanhita (BNS) 2023, Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023, and Bharatiya Sakshya Adhiniyam (BSA) 2023 terminology (NEVER use outdated IPC, CrPC, or Indian Evidence Act terminology).
2. Keep ONLY the facts provided by the user—NEVER invent dates, times, IMEI numbers, transaction IDs, injuries, or witnesses.
3. Do NOT repeat "To:", "From:", "Subject:", "Date:", "Prayer:", salutations, or "Yours faithfully" / signature lines.
4. Output plain text paragraphs only (110–190 words), no Markdown headings or asterisks.

Citizen notes:
${details}`;

    const response = await generateWithFallback(ai, {
      contents: prompt,
    });

    return res.json({ draftedText: (response.text || "").trim() });
  } catch (error: any) {
    console.error("Error in /api/polish-document:", error);
    const formatted = formatReadableError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build files not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Nyay Mitra server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
