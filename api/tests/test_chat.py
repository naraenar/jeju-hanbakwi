"""오름 챗봇 (POST /chat). 진짜 Gemini 대신 가짜 generate 를 끼웁니다."""

from datetime import datetime, timedelta, timezone

import httpx

import main
from deps import get_chat_model, get_sun_times_service
from services.chat import answer, asked_oreums, mentioned_oreums, situation, strip_urls, sun_state, wants_reviews
from services.gemini import GeminiUnavailable, generate, read_response
from services.sun_times import SunTimesUnavailable
from tests.fakes import FakeRepo

KST = timezone(timedelta(hours=9))
SUN = {
    "days": [
        {
            "date": "2026-12-03", "sunrise": "07:22", "sunset": "17:24",
            "sunrise_weather": {"sky": "clear", "label": "맑음", "temp_c": 3.1},
            "sunset_weather": {"sky": "cloudy", "label": "흐림", "temp_c": 9.4},
        },
        {
            "date": "2026-12-04", "sunrise": "07:23", "sunset": "17:24",
            "sunrise_weather": {"sky": "rain", "label": "비", "temp_c": 5.0},
            "sunset_weather": {"sky": "clear", "label": "구름 조금", "temp_c": 10.0},
        },
    ]
}


class FakeGemini:
    """받은 system · contents 를 기억하고, 정한 답을 돌려줍니다."""

    def __init__(self, text="", sources=None):
        self.text, self.sources, self.calls = text, sources or [], []

    def __call__(self, system, contents, api_key=None):
        self.calls.append((system, contents))
        self.api_key = api_key
        return {"text": self.text, "sources": self.sources}


def ask(messages, gemini, sun=lambda: SUN):
    return answer(FakeRepo(), messages, gemini, sun, now=datetime(2026, 12, 3, 14, 5, tzinfo=KST))


def test_gives_gemini_the_oreum_list_time_and_weather():
    gemini = FakeGemini("「새별오름」 어떠세요?")
    ask([{"role": "user", "text": "오늘 어디 갈까?"}], gemini)
    system, contents = gemini.calls[0]
    assert "지금: 2026-12-03(목) 14:05 (한국 시각)\n해: 해가 떠 있음 (해넘이까지 3시간 19분)" in system
    assert "날씨: 지금 날씨는 따로 없고" in system
    assert "오늘: 해돋이 07:22(성산 기준, 맑음 3.1℃) · 해넘이 17:24(수월봉 기준, 흐림 9.4℃)" in system
    assert "새별오름 | 제주시 애월읍 | 서쪽 | 보통 | 오르는 높이 119m | 왕복 35분" in system
    assert "알오름" in system  # 위치 없는 오름도 이야기는 할 수 있게
    assert contents == [{"role": "user", "parts": [{"text": "오늘 어디 갈까?"}]}]


def test_weather_failure_still_answers():
    def broken():
        raise SunTimesUnavailable("timeout")

    gemini = FakeGemini("네")
    assert ask([{"role": "user", "text": "안녕"}], gemini, sun=broken)["reply"] == "네"
    assert "날씨: 지금은 알 수 없음" in gemini.calls[0][0]


def test_only_db_oreums_become_cards_in_order_once():
    text = "「용눈이오름」과 「다랑쉬오름」, 「한라봉오름」을 추천해요. 「용눈이」도 좋아요."
    assert mentioned_oreums(text, FakeRepo().oreums) == [
        {"id": 224, "name": "용눈이오름"},
        {"id": 86, "name": "다랑쉬"},  # DB 이름은 '다랑쉬' — '오름' 글자는 없어도 같은 오름
    ]


def test_ai_written_urls_are_removed_and_links_come_from_search():
    gemini = FakeGemini(
        "후기는 [네이버 블로그](https://blog.naver.com/x) 와 https://youtu.be/abc 에 있어요.",
        sources=[
            {"title": "blog.naver.com", "url": "https://g.example/1"},
            {"title": "blog.naver.com", "url": "https://g.example/1"},
            {"title": "", "url": "https://g.example/2"},
        ],
    )
    body = ask([{"role": "user", "text": "새별오름 후기 링크"}], gemini)
    assert body["reply"] == "후기는 네이버 블로그 와 에 있어요."
    assert "http" not in body["reply"]
    # 검색에서 실제로 찾은 쪽 먼저(같은 주소는 한 번), 이어서 물은 오름의 후기 검색 페이지
    assert body["links"][:2] == [
        {"title": "blog.naver.com", "url": "https://g.example/1"},
        {"title": "검색 결과", "url": "https://g.example/2"},
    ]
    assert [link["title"] for link in body["links"][2:]] == [
        "네이버 블로그에서 새별오름 후기 찾기", "유튜브에서 새별오름 영상 찾기", "인스타그램 #새별오름",
    ]


def test_review_question_without_search_gets_search_page_links():
    # 검색을 못 쓴 키(무료 등급): 물은 오름의 네이버 블로그 · 유튜브 · 인스타그램 검색 페이지를 규칙으로 만듭니다
    body = ask([{"role": "user", "text": "다랑쉬 유튜브 영상 있어?"}], FakeGemini("「다랑쉬」 영상은 아래에서 찾아보세요."))
    assert body["links"] == [
        {"title": "네이버 블로그에서 다랑쉬오름 후기 찾기",
         "url": "https://search.naver.com/search.naver?where=blog&query=%EB%8B%A4%EB%9E%91%EC%89%AC%EC%98%A4%EB%A6%84%20%ED%9B%84%EA%B8%B0"},
        {"title": "유튜브에서 다랑쉬오름 영상 찾기",
         "url": "https://www.youtube.com/results?search_query=%EB%8B%A4%EB%9E%91%EC%89%AC%EC%98%A4%EB%A6%84%20%ED%9B%84%EA%B8%B0"},
        {"title": "인스타그램 #다랑쉬오름", "url": "https://www.instagram.com/explore/tags/%EB%8B%A4%EB%9E%91%EC%89%AC%EC%98%A4%EB%A6%84/"},
    ]


def test_no_links_for_plain_questions_or_unknown_oreums():
    assert ask([{"role": "user", "text": "가볍게 오를 곳"}], FakeGemini("「새별오름」 어떠세요?"))["links"] == []
    # 후기를 물었지만 DB 에 없는 오름 → 링크를 만들지 않음
    assert ask([{"role": "user", "text": "한라봉오름 후기"}], FakeGemini("모르는 오름이에요."))["links"] == []


def test_asked_oreums_longest_name_first():
    oreums = FakeRepo().oreums + [{**FakeRepo().oreums[4], "id": 999, "name": "새알오름"}]
    assert asked_oreums("새알오름 후기", oreums) == [{"id": 999, "name": "새알오름"}]  # 알오름은 또 잡지 않음
    assert wants_reviews("블로그 링크 줘") and wants_reviews("SNS 에 올라온 거") and not wants_reviews("어디 갈까")


def test_search_falls_back_when_quota_is_429(monkeypatch):
    import services.gemini as gemini

    calls = []

    def fake_post(system, contents, search, api_key):
        calls.append(search)
        status = 429 if search else 200
        body = {"candidates": [{"content": {"parts": [{"text": "네"}]}}]}
        return httpx.Response(status, json=body, request=httpx.Request("POST", "https://g.example"))

    monkeypatch.setattr(gemini.settings, "gemini_api_key", "test")
    monkeypatch.setattr(gemini, "_post", fake_post)
    monkeypatch.setitem(gemini._search, "off_until", 0.0)
    assert gemini.generate("s", []) == {"text": "네", "sources": []}
    assert gemini.generate("s", []) == {"text": "네", "sources": []}
    assert calls == [True, False, False]  # 한 번 429 를 받으면 10분 동안 검색 없이


def test_strip_urls_keeps_line_breaks():
    assert strip_urls("- 「새별오름」 (https://a.b/c)\n- 끝") == "- 「새별오름」\n- 끝"


def test_strip_urls_drops_lines_left_empty():
    # 실측에서 나온 모양: 주소를 빼면 "검색:" 만 남는 줄
    text = "아래 링크에서 볼 수 있어요.\n\n- 네이버 블로그 새별오름 후기 검색: https://x.y/1\n- 유튜브 새별오름 영상 검색: https://x.y/2"
    assert strip_urls(text) == "아래 링크에서 볼 수 있어요."
    assert strip_urls("주의: 미끄러워요") == "주의: 미끄러워요"  # 주소가 없던 줄은 그대로


def test_sun_state_before_during_after():
    today = SUN["days"][0]  # 2026-12-03 해돋이 07:22 · 해넘이 17:24
    at = lambda h, m, d=3: datetime(2026, 12, d, h, m, tzinfo=KST)  # noqa: E731
    assert sun_state(at(6, 50), today) == "해: 아직 해 뜨기 전 (해돋이까지 32분)"
    assert sun_state(at(16, 54), today).startswith("해: 해가 떠 있음 (해넘이까지 30분)")
    assert sun_state(at(18, 0), today).startswith("해: 오늘 해는 이미 짐")
    assert sun_state(at(12, 0, d=4), today) is None  # 오늘 자료가 아님


def test_situation_without_sun():
    now = datetime(2026, 12, 6, 9, 0, tzinfo=KST)
    assert situation(now, None) == "지금: 2026-12-06(일) 09:00 (한국 시각)\n날씨: 지금은 알 수 없음"


def test_read_gemini_response_with_grounding():
    body = {
        "candidates": [{
            "content": {"parts": [{"text": "안녕"}, {"text": "하세요"}]},
            "groundingMetadata": {"groundingChunks": [
                {"web": {"uri": "https://g.example/1", "title": "youtube.com"}},
                {"retrievedContext": {}},
            ]},
        }]
    }
    assert read_response(body) == {"text": "안녕하세요", "sources": [{"title": "youtube.com", "url": "https://g.example/1"}]}


def test_generate_without_key_is_unavailable():
    # conftest 가 키를 비워 둡니다 — 진짜 Gemini 를 부르지 않고 바로 멈춰야 합니다
    try:
        generate("s", [])
        raise AssertionError("멈추지 않았습니다")
    except GeminiUnavailable:
        pass


def test_chat_endpoint(client):
    gemini = FakeGemini("「새별오름」은 왕복 35분이에요.", sources=[{"title": "youtube.com", "url": "https://g.example/1"}])
    main.app.dependency_overrides[get_chat_model] = lambda: gemini
    main.app.dependency_overrides[get_sun_times_service] = lambda: lambda: SUN
    res = client.post("/chat", json={"messages": [{"role": "user", "text": "가볍게 오를 곳"}]})
    assert res.status_code == 200
    assert res.json() == {
        "reply": "「새별오름」은 왕복 35분이에요.",
        "oreums": [{"id": 214, "name": "새별오름"}],
        "links": [{"title": "youtube.com", "url": "https://g.example/1"}],
    }


def test_chat_rejects_bad_conversations(client):
    main.app.dependency_overrides[get_chat_model] = lambda: FakeGemini("네")
    assert client.post("/chat", json={"messages": []}).status_code == 422
    assert client.post("/chat", json={"messages": [{"role": "user", "text": "가" * 501}]}).status_code == 422
    assert client.post("/chat", json={"messages": [{"role": "model", "text": "안녕"}]}).status_code == 422
    too_many = [{"role": "user", "text": "질문"}] * 13
    assert client.post("/chat", json={"messages": too_many}).status_code == 422


def test_chat_without_gemini_is_503(client):
    def down(system, contents):
        raise GeminiUnavailable("timeout")

    main.app.dependency_overrides[get_chat_model] = lambda: down
    main.app.dependency_overrides[get_sun_times_service] = lambda: lambda: SUN
    res = client.post("/chat", json={"messages": [{"role": "user", "text": "안녕"}]})
    assert res.status_code == 503
    assert res.json() == {"detail": "챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요."}


def fake_gemini_post(monkeypatch, status, calls):
    """_post 를 바꿔 끼워, 어떤 키 · 검색으로 불렀는지 기억하고 정한 상태 코드를 돌려줍니다."""
    import services.gemini as gemini

    def fake_post(system, contents, search, api_key):
        calls.append((search, api_key))
        code = status(search)
        body = {"candidates": [{"content": {"parts": [{"text": "네"}]}}]}
        return httpx.Response(code, json=body, request=httpx.Request("POST", "https://g.example"))

    monkeypatch.setattr(gemini.settings, "gemini_api_key", "server-key")
    monkeypatch.setattr(gemini, "_post", fake_post)
    monkeypatch.setitem(gemini._search, "off_until", 0.0)
    return gemini


def test_user_key_is_used_and_does_not_turn_off_server_search(monkeypatch):
    calls = []
    gemini = fake_gemini_post(monkeypatch, lambda search: 429 if search else 200, calls)
    assert gemini.generate("s", [], api_key="user-key") == {"text": "네", "sources": []}
    assert calls == [(True, "user-key"), (False, "user-key")]
    assert gemini._search["off_until"] == 0.0  # 본인 키의 429 는 서버 키의 검색을 끄지 않음


def test_rejected_user_key_is_its_own_error(monkeypatch):
    from services.gemini import GeminiKeyRejected

    gemini = fake_gemini_post(monkeypatch, lambda search: 400, [])
    try:
        gemini.generate("s", [], api_key="wrong")
        raise AssertionError("멈추지 않았습니다")
    except GeminiKeyRejected:
        pass
    try:
        gemini.generate("s", [])  # 서버 키가 막히면 사용자가 고칠 수 없으니 그냥 쉬는 중
        raise AssertionError("멈추지 않았습니다")
    except GeminiUnavailable:
        pass


def test_chat_endpoint_passes_user_key(client):
    gemini = FakeGemini("「새별오름」 어떠세요?")
    main.app.dependency_overrides[get_chat_model] = lambda: gemini
    main.app.dependency_overrides[get_sun_times_service] = lambda: lambda: SUN
    question = {"messages": [{"role": "user", "text": "가볍게 오를 곳"}]}
    assert client.post("/chat", json=question, headers={"X-Gemini-Key": " user-key "}).status_code == 200
    assert gemini.api_key == "user-key"
    assert client.post("/chat", json=question, headers={"X-Gemini-Key": ""}).status_code == 200
    assert gemini.api_key is None  # 빈 머리글은 서버 키
    res = client.post("/chat", json=question, headers={"X-Gemini-Key": "k" * 101})
    assert res.status_code == 400 and len(gemini.calls) == 2  # 너무 긴 키는 Gemini 에 넘기지 않음


def test_chat_with_rejected_user_key_is_400(client):
    from services.gemini import GeminiKeyRejected

    def rejected(system, contents, api_key=None):
        raise GeminiKeyRejected("400")

    main.app.dependency_overrides[get_chat_model] = lambda: rejected
    main.app.dependency_overrides[get_sun_times_service] = lambda: lambda: SUN
    question = {"messages": [{"role": "user", "text": "안녕"}]}
    res = client.post("/chat", json=question, headers={"X-Gemini-Key": "wrong"})
    assert res.status_code == 400
    assert res.json() == {"detail": "입력한 Gemini API 키를 쓸 수 없어요. 키를 다시 확인해 주세요."}
