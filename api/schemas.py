"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from typing import Literal

from pydantic import BaseModel, Field, model_validator


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class SpotList(BaseModel):
    items: list[Spot]
    total: int
    page: int
    size: int


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]


class Oreum(BaseModel):
    """오롬의 오름 한 곳. DB(003_oreums.sql)의 칸 + 서버가 계산한 difficulty · trail_km · minutes"""

    id: int                               # 공공데이터 오름현황의 연번
    name: str
    city: str                             # 제주시 · 서귀포시
    region: str                           # 시 + 읍·면·동
    area: str                             # 동 · 서 · 남 · 북 · 중산간
    address: str = ""
    lat: float | None = None              # 없으면 지도에 그리지 않습니다
    lng: float | None = None
    # 위치를 어디서 가져왔나: 공공데이터 · OpenStreetMap(화면에 출처 표시) · 우리가 넣은 값. 위치가 없으면 None
    location_source: Literal["public", "osm", "manual"] | None = None
    elevation: float                      # 표고(m)
    relative_height: float                # 비고(m) — 실제로 오르는 높이
    area_m2: float                        # 면적(㎡)
    shape: str = ""                       # 말굽형 · 원추형 · 원형 · 복합형
    summary: str = ""
    description: str = ""
    image_url: str | None = None
    image_credit: str | None = None
    image_source_url: str | None = None
    parking: bool | None = None           # 모르면 null
    toilet: bool | None = None
    restricted: bool = False              # 휴식년(출입 금지)
    # 서버가 계산한 값 (services/oreum_grade.py — 어림값)
    difficulty: Literal["easy", "normal", "hard"]
    trail_km: float                       # 왕복 탐방 거리(km)
    minutes: int                          # 왕복 탐방 시간(분)


class Summit(BaseModel):
    """완등 한 줄 (docs/api.md 의 완등)"""
    oreum_id: int
    created_at: str


class Review(BaseModel):
    """공개 리뷰 (docs/api.md 의 리뷰). 쓴 사람은 닉네임 · 아이콘으로만 보입니다(이메일 · 사용자 ID 는 내보내지 않음)."""
    id: int
    oreum_id: int
    nickname: str
    profile_icon: str
    body: str
    photos: list[str] = []
    created_at: str
    updated_at: str


class OreumList(BaseModel):
    items: list[Oreum]
    total: int


class CourseOreum(BaseModel):
    id: int
    name: str
    region: str
    relative_height: float
    trail_km: float
    minutes: int
    has_location: bool


class CourseArea(BaseModel):
    area: str
    oreums: list[CourseOreum]


class CourseLevel(BaseModel):
    difficulty: Literal["easy", "normal", "hard"]
    label: str                            # 쉬움 · 보통 · 어려움
    guide: str                            # 이 단계가 어떤 오름인지
    total: int
    areas: list[CourseArea]


class CourseList(BaseModel):
    levels: list[CourseLevel]


class SunWeather(BaseModel):
    sky: Literal["clear", "cloudy", "rain"]  # clear 면 해를 볼 수 있음
    label: str                              # 맑음 · 구름 조금 · 흐림 · 비 …
    temp_c: float                           # 기온(℃)


class SunDay(BaseModel):
    date: str                               # "2026-12-02" (한국 날짜)
    sunrise: str                            # "07:21" — 동쪽 성산 기준
    sunset: str                             # "17:24" — 서쪽 수월봉 기준
    sunrise_weather: SunWeather
    sunset_weather: SunWeather


class SunTimes(BaseModel):
    days: list[SunDay]                      # 오늘, 내일


class ChatMessage(BaseModel):
    role: Literal["user", "model"]          # 사용자 · 챗봇
    text: str = Field(min_length=1, max_length=500)


class ChatRequest(BaseModel):
    """대화 전체 (화면이 들고 있다가 보냄). 마지막은 사용자 말"""

    messages: list[ChatMessage] = Field(min_length=1, max_length=12)

    @model_validator(mode="after")
    def last_is_user(self):
        if self.messages[-1].role != "user":
            raise ValueError("마지막 말은 사용자(user)여야 합니다.")
        return self


class ChatOreum(BaseModel):
    id: int
    name: str


class ChatLink(BaseModel):
    title: str                              # 사이트 이름
    url: str                                # Google 검색에서 실제로 찾은 쪽


class ChatReply(BaseModel):
    reply: str
    oreums: list[ChatOreum]                 # 답에 나온 DB 의 오름 (최대 5)
    links: list[ChatLink]                   # 실제 검색 결과 (최대 5)


class AdminStatus(BaseModel):
    """GET /me/admin 의 답."""
    is_admin: bool


class AdminAccount(BaseModel):
    """관리자 한 명 (admins 표 한 줄)."""
    email: str
    added_by: str
    created_at: str


class AdminList(BaseModel):
    owner: str
    admins: list[AdminAccount]


class AdminAdd(BaseModel):
    email: str


class OreumInput(BaseModel):
    """관리자가 오름을 넣고 고칠 때 보내는 칸 (Oreum 에서 id · 계산값을 뺀 것).
    타입만 여기서 보고, 이름 길이 · 위치 범위 같은 규칙은 services/admin_oreums.py 가 한국어 이유와 함께 확인합니다."""
    name: str
    city: str
    region: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    location_source: Literal["public", "osm", "manual"] | None = None
    elevation: float
    relative_height: float
    area_m2: float
    shape: str = ""
    summary: str = ""
    description: str = ""
    image_url: str | None = None
    image_credit: str | None = None
    image_source_url: str | None = None
    parking: bool | None = None
    toilet: bool | None = None
    restricted: bool = False


class AdminOreum(Oreum):
    """관리자가 보는 오름: 숨겼는지까지."""
    hidden: bool = False


class AdminOreumList(BaseModel):
    items: list[AdminOreum]
    total: int


MapSpotArt = Literal["grass", "horse", "camellia", "plane"]


class MapSpot(BaseModel):
    """지도 장식을 누르면 뜨는 오름 추천 (011_map_spots.sql)."""
    id: int
    art: MapSpotArt
    oreum_id: int
    tag: str
    title: str
    body: str
    tip: str


class MapSpotInput(BaseModel):
    """관리자가 지도 추천을 넣고 고칠 때. 글자 길이 규칙은 services/map_spots.py"""
    art: MapSpotArt
    oreum_id: int
    tag: str
    title: str
    body: str
    tip: str


class MapSpotDraftRequest(BaseModel):
    art: MapSpotArt
    oreum_id: int


class MapSpotDraft(BaseModel):
    """AI 가 만든 문구 초안 (저장하지 않음)"""
    tag: str
    title: str
    body: str
    tip: str


class User(BaseModel):
    """Supabase 가 토큰으로 확인해 준 사용자. 화면이 보낸 ID 가 아니라 이것만 믿습니다."""
    id: str
    email: str | None = None
    metadata: dict = {}   # Supabase 의 user_metadata (nickname · profile_icon). 사용자가 바꿀 수 있어 믿지 않고 확인해서 씀


class DeleteMeResult(BaseModel):
    google_disconnected: bool               # 구글 "연결된 앱" 목록에서도 끊었는지
