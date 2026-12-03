"""오름 챗봇 주소. 누구나 쓸 수 있습니다. (대화도, 사용자가 보낸 본인 키도 저장하지 않습니다)"""

from functools import partial

from fastapi import APIRouter, Depends, Header, HTTPException

from deps import get_chat_model, get_sun_times_service
from repo import get_repo
from schemas import ChatReply, ChatRequest
from services import chat as chat_service
from services.gemini import GeminiKeyRejected, GeminiUnavailable

router = APIRouter(tags=["오름 챗봇"])

KEY_REJECTED = "입력한 Gemini API 키를 쓸 수 없어요. 키를 다시 확인해 주세요."
# Gemini 키는 39자 남짓 — 터무니없이 긴 값은 Gemini 에 넘기지 않고 바로 돌려보냅니다
MAX_KEY_LENGTH = 100


@router.post("/chat", response_model=ChatReply)
def chat(
    body: ChatRequest,
    repo=Depends(get_repo),
    generate=Depends(get_chat_model),
    get_sun_times=Depends(get_sun_times_service),
    gemini_key: str | None = Header(default=None, alias="X-Gemini-Key"),
):
    messages = [m.model_dump() for m in body.messages]
    user_key = (gemini_key or "").strip()
    if len(user_key) > MAX_KEY_LENGTH:
        raise HTTPException(status_code=400, detail=KEY_REJECTED)
    if user_key:
        generate = partial(generate, api_key=user_key)
    try:
        return chat_service.answer(repo, messages, generate, get_sun_times)
    except GeminiKeyRejected:
        raise HTTPException(status_code=400, detail=KEY_REJECTED)
    except GeminiUnavailable:
        raise HTTPException(status_code=503, detail="챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요.")
