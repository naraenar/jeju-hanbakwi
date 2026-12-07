"""로그인 확인.

화면(웹·앱)이 구글 로그인으로 받은 토큰을 `Authorization: Bearer <토큰>` 으로 보내면,
서버가 Supabase 에 "이 토큰 주인이 누구냐"고 물어 사용자를 확인합니다.
화면이 보낸 사용자 ID 를 그대로 믿지 않는 것이 핵심입니다.
"""

import httpx
from fastapi import Depends, Header, HTTPException

from config import settings
from repo import get_repo
from schemas import User
from services.admin import is_admin

# 연결은 한 번만 만들어 계속 씁니다. httpx.get(...) 을 부를 때마다 연결을 새로 만들면 매번 0.2초쯤 더 걸립니다.
_http = httpx.Client(timeout=5)


def verify_token(token: str) -> User | None:
    """Supabase 에 토큰을 확인받습니다. 틀리거나 만료됐으면(또는 Supabase 설정이 없으면) None."""
    if not settings.supabase_url:
        return None
    try:
        response = _http.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={"apikey": settings.supabase_service_role_key, "Authorization": f"Bearer {token}"},
        )
    except httpx.HTTPError:
        return None
    if response.status_code != 200:
        return None
    data = response.json()
    if not data.get("id"):
        return None
    # user_metadata: 화면이 저장한 닉네임 · 프로필 아이콘 (리뷰에 쓴 사람으로 적음). 사용자가 직접 바꿀 수 있는 값이라 쓰는 쪽에서 다시 확인합니다.
    return User(id=data["id"], email=data.get("email"), metadata=data.get("user_metadata") or {})


def get_current_user(authorization: str | None = Header(default=None)) -> User:
    """로그인이 필요한 주소에 붙이는 문지기. 통과 못 하면 401."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
    user = verify_token(authorization[7:].strip())
    if user is None:
        raise HTTPException(status_code=401, detail="로그인 정보가 올바르지 않거나 만료되었습니다.")
    return user


def require_admin(user: User = Depends(get_current_user), repo=Depends(get_repo)) -> User:
    """관리자만 쓰는 주소(/admin/...)에 붙이는 문지기. 로그인 안 했으면 401, 관리자가 아니면 403."""
    if not is_admin(user, repo):
        raise HTTPException(status_code=403, detail="관리자만 쓸 수 있어요.")
    return user
