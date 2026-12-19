from fastapi import APIRouter, HTTPException
from openai import AsyncOpenAI
from pydantic import BaseModel, Field

from app.config import settings

router = APIRouter(prefix="/chat", tags=["AI Assistant"])


class ChatMessage(BaseModel):
    role: str = Field(pattern="^(system|user|assistant)$")
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1)
    model: str | None = None
    temperature: float = Field(default=0.7, ge=0, le=2)


class ChatResponse(BaseModel):
    content: str


@router.post("", response_model=ChatResponse)
async def chat(payload: ChatRequest):
    if not settings.openai_api_key:
        raise HTTPException(
            status_code=503,
            detail="AI provider is not configured. Set OPENAI_API_KEY in backend .env.",
        )

    client = AsyncOpenAI(api_key=settings.openai_api_key)
    try:
        result = await client.chat.completions.create(
            model=payload.model or settings.openai_default_model,
            messages=[message.model_dump() for message in payload.messages],
            temperature=payload.temperature,
        )
        content = result.choices[0].message.content or ""
        return ChatResponse(content=content)
    except Exception as exc:
        # Do not expose provider credentials or raw exception details to clients.
        raise HTTPException(status_code=502, detail="AI provider request failed.") from exc
