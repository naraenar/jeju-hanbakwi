"""구글 "연결된 앱" 끊기 (탈퇴 DELETE /me 에서 씀).

구글 로그인을 하면 구글 계정에 "이 앱에 로그인을 허락함"이 남습니다(Google 계정 → 보안 → 타사 앱 및 서비스).
우리 쪽 계정(Supabase)을 지워도 구글은 모르므로, 구글에 토큰을 보내 허락을 거둬 달라고(revoke) 따로 부탁합니다.
https://developers.google.com/identity/protocols/oauth2/web-server#tokenrevoke
"""

import httpx

URL = "https://oauth2.googleapis.com/revoke"

# 응답이 5초 넘게 없으면 포기합니다. 끊지 못해도 탈퇴는 그대로 진행합니다.
_http = httpx.Client(timeout=5)


def revoke_google_token(token: str) -> bool:
    """구글에 연결 끊기를 요청합니다. 끊었으면 True, 토큰이 만료됐거나 구글에 닿지 못했으면 False."""
    try:
        response = _http.post(URL, data={"token": token})
    except httpx.HTTPError:
        return False
    return response.status_code == 200
