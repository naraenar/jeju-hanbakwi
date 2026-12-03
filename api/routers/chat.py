"""오름 챗봇 주소. 누구나 쓸 수 있습니다. (대화는 저장하지 않습니다)"""

from fastapi import APIRouter, Depends, HTTPException

from deps import get_chat_model, get_sun_times_service
from repo import get_repo
from schemas import ChatReply, ChatRequest
from services import chat as chat_service
from services.gemini import GeminiUnavailable

router = APIRouter(tags=["오름 챗봇"])


@router.post("/chat", response_model=ChatReply)
def chat(
    body: ChatRequest,
    repo=Depends(get_repo),
    generate=Depends(get_chat_model),
    get_sun_times=Depends(get_sun_times_service),
):
    messages = [m.model_dump() for m in body.messages]
    try:
        return chat_service.answer(repo, messages, generate, get_sun_times)
    except GeminiUnavailable:
        raise HTTPException(status_code=503, detail="챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요.")
