"""로그인한 사람만 쓰는 주소. 탈퇴(DELETE /me)와 관리자 확인(GET /me/admin).

get_current_user 가 토큰을 확인해 준 user.id 만 씁니다.
화면이 보낸 사용자 ID 는 받지 않습니다. (남의 ID 를 적어 보내면 남의 계정을 지울 수 있게 되므로)
"""

from fastapi import APIRouter, Depends, Header, HTTPException

from auth import get_current_user
from deps import get_google_revoker
from repo import get_repo
from schemas import AdminStatus, DeleteMeResult, User
from services.account import AccountDeleteFailed, delete_account
from services.admin import is_admin

router = APIRouter(prefix="/me", tags=["내 정보"])


@router.delete("", response_model=DeleteMeResult)
def delete_me(
    user: User = Depends(get_current_user),
    repo=Depends(get_repo),
    revoke=Depends(get_google_revoker),
    x_google_token: str | None = Header(default=None),
):
    """탈퇴: (구글 토큰이 오면) 구글 연결을 끊고, 내 로그인 계정을 지웁니다. 찜 · 일정은 DB 가 함께 지웁니다."""
    try:
        google_disconnected = delete_account(user.id, x_google_token, repo, revoke)
    except AccountDeleteFailed:
        # 화면은 이 문구를 보여 주고 로그인 상태를 그대로 둡니다.
        raise HTTPException(status_code=502, detail="탈퇴를 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.")
    return {"google_disconnected": google_disconnected}


@router.get("/admin", response_model=AdminStatus)
def get_admin_status(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """내가 관리자인지. 화면은 이 답으로 관리자 메뉴를 보여 줄지만 정합니다(막는 것은 require_admin)."""
    return {"is_admin": is_admin(user, repo)}
