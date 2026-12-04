"""로그인한 사람만 쓰는 주소. 지금은 탈퇴(DELETE /me)만 있습니다.

get_current_user 가 토큰을 확인해 준 user.id 만 씁니다.
화면이 보낸 사용자 ID 는 받지 않습니다. (남의 ID 를 적어 보내면 남의 계정을 지울 수 있게 되므로)
"""

from fastapi import APIRouter, Depends, HTTPException, Response

from auth import get_current_user
from repo import get_repo
from schemas import User

router = APIRouter(prefix="/me", tags=["내 정보"])


@router.delete("", status_code=204)
def delete_me(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """탈퇴: 내 로그인 계정을 지웁니다. 찜 · 일정은 DB 가 함께 지웁니다."""
    try:
        repo.delete_user(user.id)
    except Exception:
        # Supabase 에 닿지 못했거나 거절당함. 화면은 이 문구를 보여 주고 로그인 상태를 그대로 둡니다.
        raise HTTPException(status_code=502, detail="탈퇴를 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.")
    return Response(status_code=204)
