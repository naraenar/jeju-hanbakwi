"""Gemini 를 부르는 유일한 곳 (오름 챗봇).

새 패키지 없이 이미 쓰는 httpx 로 Gemini REST 주소를 부릅니다.
Google 검색 도구(google_search)를 켜면 Gemini 가 스스로 검색하고, 실제로 찾은 쪽을 groundingMetadata 에 담아 줍니다.
무료 등급 키는 검색 할당량이 없어 429 가 나오므로, 그때는 검색 없이 다시 묻고 10분 동안은 검색을 켜지 않습니다.
"""

import time

import httpx

from config import settings

# 2026-12 기준 이 키로 쓸 수 있는 모델. gemini-2.5-flash 는 새 사용자에게 막힘(404),
# gemini-3.8-flash 는 자주 붐빔(503) — Gemini 가 오류 글에서 권한 lite 모델을 씁니다.
MODEL = "gemini-3.5-flash-lite"
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
SEARCH_OFF_SECONDS = 600

# 검색까지 하면 10초를 넘기기도 해서 넉넉히 기다립니다
_http = httpx.Client(timeout=40)
_search = {"off_until": 0.0}


class GeminiUnavailable(Exception):
    """키가 없거나, Gemini 가 응답하지 않거나, 답이 비었을 때."""


def _post(system: str, contents: list[dict], search: bool) -> httpx.Response:
    body = {
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.6},
    }
    if search:
        body["tools"] = [{"google_search": {}}]
    # 키는 주소(쿼리)가 아니라 머리글에 넣습니다 — 주소는 기록에 남기 쉬워서
    return _http.post(URL, headers={"x-goog-api-key": settings.gemini_api_key}, json=body)


def generate(system: str, contents: list[dict]) -> dict:
    """대화(contents: [{role, parts:[{text}]}]) → {"text": 답 글, "sources": [{"title", "url"}]}"""
    if not settings.gemini_api_key:
        raise GeminiUnavailable("GEMINI_API_KEY 가 없습니다.")
    try:
        search = time.time() >= _search["off_until"]
        response = _post(system, contents, search)
        if search and response.status_code == 429:
            # 검색 할당량이 없음 → 검색 없이 다시 (링크는 services/chat.py 가 검색 페이지로 채움)
            _search["off_until"] = time.time() + SEARCH_OFF_SECONDS
            response = _post(system, contents, search=False)
        response.raise_for_status()
        return read_response(response.json())
    except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as error:
        # 오류 글에 키가 섞이지 않게 종류만 남깁니다
        raise GeminiUnavailable(type(error).__name__) from error


def read_response(body: dict) -> dict:
    """Gemini 응답 → 답 글 + 검색에서 실제로 찾은 쪽."""
    candidate = body["candidates"][0]
    text = "".join(part.get("text", "") for part in candidate["content"]["parts"]).strip()
    if not text:
        raise ValueError("답이 비었습니다.")
    chunks = (candidate.get("groundingMetadata") or {}).get("groundingChunks") or []
    sources = [
        {"title": c["web"].get("title") or "", "url": c["web"]["uri"]}
        for c in chunks
        if c.get("web", {}).get("uri")
    ]
    return {"text": text, "sources": sources}
