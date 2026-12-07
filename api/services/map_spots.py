"""지도 추천 일: 누구나 보는 목록, 관리자의 넣기 · 고치기 · 지우기, AI 문구 초안. docs/api.md 의 "지도 추천".

그림은 화면에 미리 그려 둔 네 가지(억새 · 말 · 동백꽃 · 비행기) 중에서 고르고, AI 는 문구만 씁니다.
비행기는 공항으로 날아오는 한 대뿐이라 하나만 둡니다.
"""

import json
import re

from services.gemini import GeminiUnavailable
from services.oreums import get_oreum

# 카드 한 장에 들어가는 길이. 넘으면 휴대폰에서 카드가 지도를 다 덮어서 정했습니다
LIMITS = {"tag": 20, "title": 40, "body": 160, "tip": 40}
TEXT_KEYS = list(LIMITS)

# 관리자가 고른 그림 = 이 추천의 주제. AI 초안의 이름표 · 제목 · 설명이 모두 이 낱말을 중심으로 쓰이게 합니다
ART_TOPIC = {
    "grass": "억새",
    "horse": "조랑말",
    "camellia": "동백꽃",
    "canola": "유채꽃",
    "crater": "분화구",
    "plane": "비행기 이착륙 구경",
}

# AI 에게 그림 뜻을 알려 주는 말 (그림과 맞는 문구를 쓰라고)
ART_MEANING = {
    "grass": "오름 곁에 바람에 흔들리는 억새 그림이 있어요. 억새 · 가을 산책 느낌으로.",
    "horse": "오름 곁에 걸어다니는 제주 조랑말 그림이 있어요. 말 · 목장 · 초원 느낌으로.",
    "camellia": "오름 곁에 동백꽃 그림이 있어요. 겨울 · 이른 봄 동백꽃 산책 느낌으로.",
    "canola": "오름 곁에 노란 유채꽃 그림이 있어요. 봄 유채꽃밭 산책 느낌으로.",
    "crater": "오름 곁에 꼭대기가 움푹 파인 분화구(굼부리) 그림이 있어요. 분화구 둘레길 · 굼부리 구경 느낌으로.",
    "plane": "제주공항으로 날아오는 비행기 그림을 누르면 뜨는 카드예요. 비행기 이착륙 구경 느낌으로.",
}


class MapSpotInvalid(Exception):
    """규칙에 맞지 않는 입력. 메시지가 화면에 그대로 나갑니다."""


class MapSpotMissing(Exception):
    """없는 추천 번호"""


class PlaneTaken(Exception):
    """비행기가 이미 있음"""


class OreumMissing(Exception):
    """없는(또는 숨긴) 오름"""


class DraftFailed(Exception):
    """AI 가 답하지 않았거나(unavailable=True), 답을 읽지 못함"""

    def __init__(self, unavailable: bool):
        super().__init__("unavailable" if unavailable else "unreadable")
        self.unavailable = unavailable


def list_public(repo) -> list[dict]:
    """누구나 보는 추천: 숨긴 오름의 추천은 뺍니다(repo.list_oreums 는 숨긴 오름을 주지 않음)"""
    shown = {o["id"] for o in repo.list_oreums()}
    return [m for m in repo.list_map_spots() if m["oreum_id"] in shown]


def list_all(repo) -> list[dict]:
    return repo.list_map_spots()


def _clean(data: dict, repo) -> dict:
    fields = {key: data[key].strip() for key in TEXT_KEYS}
    names = {"tag": "이름표", "title": "제목", "body": "설명", "tip": "한마디"}
    for key, limit in LIMITS.items():
        if not 1 <= len(fields[key]) <= limit:
            raise MapSpotInvalid(f"{names[key]}은(는) 1~{limit}자로 적어 주세요.")
    if repo.get_oreum(data["oreum_id"]) is None:
        raise MapSpotInvalid("고른 오름을 찾을 수 없어요. 숨긴 오름은 고를 수 없어요.")
    return {**fields, "art": data["art"], "oreum_id": data["oreum_id"]}


def _check_plane(art: str, repo, except_id: int | None = None) -> None:
    if art == "plane" and any(m["art"] == "plane" and m["id"] != except_id for m in repo.list_map_spots()):
        raise PlaneTaken()


def create(data: dict, repo) -> dict:
    fields = _clean(data, repo)
    _check_plane(fields["art"], repo)
    return repo.insert_map_spot(fields)


def update(spot_id: int, data: dict, repo) -> dict:
    if repo.get_map_spot(spot_id) is None:
        raise MapSpotMissing()
    fields = _clean(data, repo)
    _check_plane(fields["art"], repo, except_id=spot_id)
    repo.update_map_spot(spot_id, fields)
    return repo.get_map_spot(spot_id)


def delete(spot_id: int, repo) -> None:
    if repo.get_map_spot(spot_id) is None:
        raise MapSpotMissing()
    repo.delete_map_spot(spot_id)


# ---------- AI 문구 초안 ----------

SYSTEM = (
    "너는 제주 오름 소개 서비스 '오롬'의 지도 카드 문구를 쓰는 사람이야. "
    "주어진 오름 정보에 있는 사실만 쓰고, 없는 시설 · 거리 · 시간을 지어내지 마. "
    "다정한 해요체로, 초보 여행자가 가 보고 싶게 써. "
    # 예시를 한 주제(예: 억새)로만 들면 AI 가 고른 주제와 상관없이 그쪽으로 쏠려서, 주제 자리를 비워 둔 틀로 보여 줍니다
    "요청마다 '추천 주제'가 있어. 관리자가 직접 고른 주제이니 꼭 따르고, tag · title · body 모두 그 주제를 중심으로 써. "
    "지도에 그려진 그림 이야기(예: '그림이 있는')는 문구에 쓰지 말고, 실제 오름에서 보고 걷는 것처럼 써. "
    'JSON 하나로만 답해: {"tag": "...", "title": "...", "body": "...", "tip": "..."} '
    f"tag 는 {LIMITS['tag']}자 안의 짧은 이름표(틀: '<주제> 산책 추천'), "
    f"title 은 {LIMITS['title']}자 안, 주제 낱말을 꼭 넣어서(틀: '<오름 이름>에 <주제> 보러 가요'), "
    f"body 는 {LIMITS['body']}자 안의 두 문장, "
    f"tip 은 {LIMITS['tip']}자 안의 걷기 한마디(예: 완만한 길이라 왕복 1시간쯤이에요)."
)


def draft_prompt(art: str, oreum: dict) -> str:
    """AI 에게 주는 오름 정보. DB 에 있는 것만 줍니다(지어내지 않게)"""
    topic = ART_TOPIC[art]
    lines = [
        f"추천 주제: {topic}. 이름표 · 제목 · 설명 모두 '{topic}' 이야기를 중심으로 써 줘.",
        ART_MEANING[art],
        f"오름 이름: {oreum['name']}",
        f"지역: {oreum['region']} ({oreum['area']}쪽)",
        f"표고 {oreum['elevation']}m, 기슭에서 오르는 높이(비고) {oreum['relative_height']}m",
        f"어림 탐방: 왕복 {oreum['trail_km']}km, {oreum['minutes']}분",
    ]
    if oreum.get("shape"):
        lines.append(f"형태: {oreum['shape']}")
    if oreum.get("description"):
        lines.append(f"소개: {oreum['description'][:600]}")
    if oreum.get("restricted"):
        lines.append("지금 휴식년(출입 금지)이에요. 오르라고 권하지 말고 멀리서 보는 곳으로 소개해.")
    return "\n".join(lines)


def read_draft(text: str) -> dict:
    """AI 답 → {tag, title, body, tip}. ```json 울타리나 앞뒤 말이 붙어도 첫 { … } 만 읽고, 길이에 맞춰 자릅니다."""
    found = re.search(r"\{.*\}", text, re.DOTALL)
    if not found:
        raise DraftFailed(unavailable=False)
    try:
        body = json.loads(found.group(0))
    except json.JSONDecodeError as error:
        raise DraftFailed(unavailable=False) from error
    if not isinstance(body, dict):
        raise DraftFailed(unavailable=False)
    result = {key: str(body.get(key, "")).strip()[: LIMITS[key]] for key in TEXT_KEYS}
    if not all(result.values()):
        raise DraftFailed(unavailable=False)
    return result


def draft(art: str, oreum_id: int, repo, generate) -> dict:
    """generate(system, contents) 는 services.gemini.generate 모양 (테스트에서는 가짜)"""
    oreum = get_oreum(repo, oreum_id)   # 난이도 · 시간까지 붙은 오름 (숨긴 오름은 None)
    if oreum is None:
        raise OreumMissing()
    contents = [{"role": "user", "parts": [{"text": draft_prompt(art, oreum)}]}]
    try:
        answer = generate(SYSTEM, contents)
    except GeminiUnavailable as error:
        raise DraftFailed(unavailable=True) from error
    return read_draft(answer["text"])
