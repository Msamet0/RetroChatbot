import os
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, Field

from app.prompts import SYSTEM_PROMPTS

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
MAX_HISTORY = 20  # modele gönderilecek en fazla geçmiş mesaj sayısı

app = FastAPI(title="RetroChatbot", description="Kendini 1990'larda sanan sohbet botu")

_client: genai.Client | None = None


def get_client() -> genai.Client:
    global _client
    if _client is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="GEMINI_API_KEY tanımlı değil (.env dosyasını kontrol edin).")
        _client = genai.Client(api_key=api_key)
    return _client


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[Message] = []
    era: Literal["1990", "2030"] = "1990"  # hangi çağın karakteri konuşacak


class ChatResponse(BaseModel):
    reply: str


@app.get("/health")
async def health():
    return {"status": "ok", "model": GEMINI_MODEL}


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    # Gemini'de asistan rolünün adı "model"
    contents = [
        types.Content(
            role="model" if m.role == "assistant" else "user",
            parts=[types.Part(text=m.content)],
        )
        for m in req.history[-MAX_HISTORY:]
    ]
    contents.append(types.Content(role="user", parts=[types.Part(text=req.message)]))

    try:
        response = await get_client().aio.models.generate_content(
            model=GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPTS[req.era]),
        )
    except errors.APIError as e:
        friendly = {
            429: "Kota doldu, biraz sonra tekrar dene.",
            503: "Model şu an çok yoğun, birkaç saniye sonra tekrar dene.",
        }
        detail = friendly.get(e.code, f"Gemini hatası ({e.code}): {e.message}")
        raise HTTPException(status_code=502, detail=detail) from e

    return ChatResponse(reply=response.text or "")


# Frontend (index.html, style.css, script.js) kök adresten sunulur.
# API rotalarından sonra eklenmeli ki /chat ve /health ezilmesin.
app.mount("/", StaticFiles(directory=BASE_DIR / "static", html=True), name="static")
