from fastapi import APIRouter, Request
from app.core.limiter import limiter
from app.schemas.assistant import SimplifyRequest, SimplifyResponse
from app.services import gemini

router = APIRouter(tags=["simplify"])


@router.post("/simplify", response_model=SimplifyResponse)
@limiter.limit("10/minute")
async def simplify(request: Request, payload: SimplifyRequest):
    simplified = await gemini.simplify_text(payload.text, payload.lang)
    return SimplifyResponse(simplified=simplified)
