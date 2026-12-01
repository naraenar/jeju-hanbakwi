"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from typing import Literal

from pydantic import BaseModel, Field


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
    """오롬의 오름 한 곳. 칸 이름은 supabase/migrations/003_oreums.sql 과 같습니다."""

    id: str
    name: str
    region: str
    area: str                             # 동 · 서 · 남 · 북 · 중산간
    address: str = ""
    lat: float
    lng: float
    elevation: float                      # 표고(m)
    relative_height: float                # 비고(m) — 실제로 오르는 높이
    shape: str = ""                       # 말굽형 · 원추형 · 원형 · 복합형
    minutes: int                          # 왕복 탐방 시간(분)
    difficulty: Literal["easy", "normal", "hard"]
    summary: str = ""
    description: str = ""
    image_url: str | None = None
    image_credit: str | None = None
    image_source_url: str | None = None
    parking: bool = False
    toilet: bool = False
    restricted: bool = False              # 휴식년(출입 금지)


class OreumList(BaseModel):
    items: list[Oreum]
    total: int
