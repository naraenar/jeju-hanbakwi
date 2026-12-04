"""주소(라우터)들이 함께 쓰는 "주입할 것"들. (의존성 주입)

FastAPI 의 Depends(...) 에 넣는 함수입니다. 주소는 "무엇이 필요한지"만 적고,
실제로 무엇을 줄지는 여기서 정합니다. 그래서 테스트에서는 가짜로 바꿔 끼울 수 있습니다.

  DB  → repo.get_repo
  해돋이 · 해넘이 시각과 날씨 → get_sun_times_service (테스트에서는 바깥 날씨 서버 대신 가짜를 끼웁니다)
  구글 연결 끊기 → get_google_revoker (탈퇴할 때)

앞으로 주소들이 함께 쓸 것이 생기면 여기에 함수를 더합니다.
"""

from services.gemini import generate
from services.google_revoke import revoke_google_token
from services.sun_times import get_sun_times


def get_sun_times_service():
    """GET /sun-times 가 쓸 함수. 테스트에서는 이 함수를 바꿔 끼워 진짜 날씨 서버를 부르지 않습니다."""
    return get_sun_times


def get_chat_model():
    """POST /chat 이 쓸 Gemini 부르기 함수. 테스트에서는 가짜를 끼워 진짜 Gemini(돈 · 시간)를 부르지 않습니다."""
    return generate


def get_google_revoker():
    """DELETE /me 가 쓸 구글 연결 끊기 함수. 테스트에서는 가짜를 끼워 진짜 구글을 부르지 않습니다."""
    return revoke_google_token
