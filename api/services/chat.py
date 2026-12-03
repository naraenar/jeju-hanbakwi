"""오름 챗봇 일 (POST /chat, docs/api.md).

1. 우리 DB 의 오름 목록 · 지금 한국 시각 · 오늘 해돋이 · 해넘이 무렵 날씨를 "알려 줄 것"으로 묶어 Gemini 에게 줍니다.
2. 답 글에서 AI 가 쓴 주소(URL)는 지웁니다. 링크는 Google 검색에서 실제로 찾은 쪽과,
   후기를 물었을 때 우리가 규칙으로 만든 네이버 블로그 · 유튜브 · 인스타그램 검색 페이지만 따로 돌려줍니다.
3. 답에 「」 로 나온 오름 중 DB 에 있는 오름만 카드로 붙입니다. (AI 가 지어낸 오름은 버림)

Gemini 를 부르는 함수(generate)는 밖에서 받습니다. 테스트에서는 가짜를 넣어 진짜 Gemini 를 부르지 않습니다.
"""

import re
from datetime import datetime, timedelta, timezone
from urllib.parse import quote

from services.oreum_grade import DIFFICULTY_LABEL, grade
from services.oreums import _normalize
from services.sun_times import SunTimesUnavailable

KST = timezone(timedelta(hours=9))

MAX_OREUMS = 5
MAX_LINKS = 5
WEEKDAYS = "월화수목금토일"

SYSTEM = """너는 제주 오름 길잡이 서비스 '오롬'의 챗봇 '돌하르방'이야.
제주 오름에 대한 질문(오름 추천, 오름 이야기 · 정보, 블로그 · 유튜브 · SNS 의 실제 후기)에 답해.

규칙:
- 친근한 표준어 존댓말로, 짧게(5~8문장 안팎) 답해. 사투리 · 이모지는 쓰지 말고, 자기소개 · 인사는 사용자가 인사할 때만 해.
- 목록이 필요하면 '- ' 로 시작하는 줄을 써.
- 오름을 말할 때는 아래 [오름 목록]에 있는 이름 그대로 「」 로 감싸 써. 예: 「새별오름」
- 추천은 [오름 목록]에 있는 오름만 해. 목록에 없는 오름을 지어내지 마.
- 휴식년(출입 금지) 오름은 추천하지 말고, 물으면 지금은 들어갈 수 없다고 알려 줘.
- 추천할 때는 [지금 상황]의 시각 · 날씨를 생각해. 해가 진 뒤에는 오르지 말고 내일을 권해. 비가 오면 짧고 쉬운 오름이나 다른 날을 권해.
- 난이도 · 거리 · 시간은 [오름 목록]의 값(높이와 넓이로 어림한 값)을 써.
- 후기 · 블로그 · 유튜브 · SNS 링크를 물으면 검색할 수 있을 때는 Google 검색으로 실제 글을 찾아. 답 글 안에는 주소(URL)를 쓰지 마.
  링크는 화면이 답 아래에 따로 붙여 줘(실제 검색 결과, 또는 네이버 블로그 · 유튜브 · 인스타그램 검색 링크).
  그래서 답 글에는 링크 목록을 쓰지 말고 "아래 링크에서 후기를 볼 수 있어요" 처럼 한 줄로만 안내해. 직접 찾지 못한 글을 찾았다고 말하지 마.
  후기 · 링크를 묻지 않은 답에서는 링크 이야기를 꺼내지 마.
- 모르는 것은 모른다고 해. 오름 · 제주 여행과 상관없는 질문이면 오름 이야기로 부드럽게 돌려.
"""


def _yes_no(value: bool | None) -> str:
    return "?" if value is None else ("있음" if value else "없음")


def oreum_lines(oreums: list[dict]) -> str:
    """오름 한 곳 = 한 줄. 수백 곳이라 꼭 필요한 값만 짧게 씁니다."""
    lines = []
    for o in sorted(oreums, key=lambda o: (o["name"], o["id"])):
        parts = [
            o["name"],
            o["region"],
            f"{o['area']}쪽",
            DIFFICULTY_LABEL[o["difficulty"]],
            f"오르는 높이 {round(o['relative_height'])}m",
            f"왕복 {o['minutes']}분",
            f"주차장 {_yes_no(o['parking'])}",
            f"화장실 {_yes_no(o['toilet'])}",
        ]
        if o["restricted"]:
            parts.append("휴식년(출입 금지)")
        if o.get("summary"):
            parts.append(o["summary"])
        lines.append(" | ".join(parts))
    return "\n".join(lines)


def _span(minutes: int) -> str:
    hours, mins = divmod(minutes, 60)
    return f"{hours}시간 {mins}분" if hours else f"{mins}분"


def sun_state(now: datetime, today: dict) -> str | None:
    """지금 해가 떠 있는지와 남은 시간. 오늘 날짜의 자료가 아니면 None"""
    if today["date"] != f"{now:%Y-%m-%d}":
        return None
    minute = now.hour * 60 + now.minute
    rise = int(today["sunrise"][:2]) * 60 + int(today["sunrise"][3:])
    sett = int(today["sunset"][:2]) * 60 + int(today["sunset"][3:])
    if minute < rise:
        return f"해: 아직 해 뜨기 전 (해돋이까지 {_span(rise - minute)})"
    if minute < sett:
        return f"해: 해가 떠 있음 (해넘이까지 {_span(sett - minute)}). 왕복 시간 + 30분 안에 내려올 수 있으면 오늘 올라도 됨"
    return "해: 오늘 해는 이미 짐 (오늘 오르기에는 늦음, 내일 낮을 권할 것)"


def situation(now: datetime, sun: dict | None) -> str:
    """지금 한국 시각과 오늘 · 내일 해돋이 · 해넘이 무렵 날씨."""
    lines = [f"지금: {now:%Y-%m-%d}({WEEKDAYS[now.weekday()]}) {now:%H:%M} (한국 시각)"]
    if sun:
        # 실측에서 14시인데 "해가 기울고 있으니 내일"이라고 답해서, 해가 떠 있는지 · 남은 시간을 서버가 계산해 줍니다
        sun_line = sun_state(now, sun["days"][0])
        if sun_line:
            lines.append(sun_line)
        # 실측에서 해돋이 무렵 예보를 '지금 날씨'로 읽어서, 무렵 예보뿐이라고 적어 둡니다
        lines.append("날씨: 지금 날씨는 따로 없고, 해돋이 · 해넘이 시각 무렵의 예보만 있음")
        for label, day in zip(("오늘", "내일"), sun["days"]):
            rise, sett = day["sunrise_weather"], day["sunset_weather"]
            lines.append(
                f"{label}: 해돋이 {day['sunrise']}(성산 기준, {rise['label']} {rise['temp_c']}℃) · "
                f"해넘이 {day['sunset']}(수월봉 기준, {sett['label']} {sett['temp_c']}℃)"
            )
    else:
        lines.append("날씨: 지금은 알 수 없음")
    return "\n".join(lines)


_MD_LINK = re.compile(r"\[([^\]]*)\]\(\s*https?://[^)]*\)")
_URL = re.compile(r"\(?<?https?://[^\s)>]+>?\)?")


def strip_urls(text: str) -> str:
    """AI 가 글 안에 쓴 주소를 지웁니다. 링크는 실제 검색 결과만 따로 보여 주기 때문입니다."""
    text = _MD_LINK.sub(r"\1", text)
    lines = []
    for line in text.split("\n"):
        cleaned = _URL.sub("", line)
        # "- 유튜브 영상 검색: https://…" 처럼 주소를 빼면 빈 껍데기만 남는 줄은 통째로 버립니다
        if cleaned != line and re.fullmatch(r"\s*(-\s*)?[^\n]{0,40}[:：]\s*|\s*-?\s*", cleaned):
            continue
        lines.append(cleaned)
    text = "\n".join(lines)
    text = re.sub(r"[ \t]{2,}", " ", text)
    return re.sub(r"[ \t]+\n", "\n", text).strip()


_BRACKETED = re.compile(r"「([^」]{1,30})」")


def mentioned_oreums(text: str, oreums: list[dict]) -> list[dict]:
    """답 글의 「이름」 중 DB 에 있는 오름 (나온 순서, 같은 오름은 한 번). 이름이 같은 오름이 여럿이면 모두."""
    by_name: dict[str, list[dict]] = {}
    for o in sorted(oreums, key=lambda o: o["id"]):
        by_name.setdefault(_normalize(o["name"]), []).append(o)
    picked: list[dict] = []
    for name in _BRACKETED.findall(text):
        for o in by_name.get(_normalize(name), []):
            if o not in picked:
                picked.append(o)
    return [{"id": o["id"], "name": o["name"]} for o in picked[:MAX_OREUMS]]


REVIEW_WORDS = ("후기", "리뷰", "링크", "블로그", "유튜브", "영상", "인스타", "sns", "브이로그")


def wants_reviews(text: str) -> bool:
    """후기 · 링크를 묻는 말인지 (검색 페이지 링크를 붙일지)"""
    return any(word in text.lower() for word in REVIEW_WORDS)


def asked_oreums(text: str, oreums: list[dict]) -> list[dict]:
    """사용자 말에 이름이 그대로 나온 DB 오름. 긴 이름부터 찾아 '알오름'이 '새알오름' 안에서 또 잡히지 않게 합니다."""
    found: list[dict] = []
    for o in sorted(oreums, key=lambda o: (-len(o["name"]), o["id"])):
        if o["name"] in text:
            text = text.replace(o["name"], " ")
            found.append({"id": o["id"], "name": o["name"]})
    return found


def search_name(name: str) -> str:
    """검색어: '다랑쉬' 처럼 '오름'이 빠진 이름은 붙여서 찾습니다 (봉 · 악 · 산으로 끝나면 그대로)"""
    return name if "오름" in name or name.endswith(("봉", "악", "산")) else f"{name}오름"


def review_search_links(name: str) -> list[dict]:
    """실제 후기를 찾아볼 수 있는 검색 페이지. 주소는 우리가 규칙으로 만들어 AI 가 지어낸 주소가 섞이지 않습니다."""
    word = search_name(name)
    tag = re.sub(r"[\s()·,]", "", word)
    query = quote(f"{word} 후기")
    return [
        {"title": f"네이버 블로그에서 {word} 후기 찾기", "url": f"https://search.naver.com/search.naver?where=blog&query={query}"},
        {"title": f"유튜브에서 {word} 영상 찾기", "url": f"https://www.youtube.com/results?search_query={query}"},
        {"title": f"인스타그램 #{tag}", "url": f"https://www.instagram.com/explore/tags/{quote(tag)}/"},
    ]


def unique_links(sources: list[dict]) -> list[dict]:
    links: list[dict] = []
    for s in sources:
        if s["url"] not in {link["url"] for link in links}:
            links.append({"title": s["title"] or "검색 결과", "url": s["url"]})
    return links[:MAX_LINKS]


def _sun_or_none(get_sun_times) -> dict | None:
    """날씨를 못 받아도 챗봇은 답합니다 (날씨만 '알 수 없음')."""
    try:
        return get_sun_times()
    except SunTimesUnavailable:
        return None


def answer(repo, messages: list[dict], generate, get_sun_times, now: datetime | None = None) -> dict:
    """대화 → {reply, oreums, links}. generate(system, contents) 는 services.gemini.generate 모양."""
    now = now or datetime.now(KST)
    sun = _sun_or_none(get_sun_times)
    oreums = [grade(o) for o in repo.list_oreums()]
    system = f"{SYSTEM}\n[지금 상황]\n{situation(now, sun)}\n\n[오름 목록] 이름 | 지역 | 쪽 | 난이도 | 오르는 높이 | 왕복 시간 | 주차장 | 화장실 | 한 줄 소개\n{oreum_lines(oreums)}"
    contents = [{"role": m["role"], "parts": [{"text": m["text"]}]} for m in messages]
    result = generate(system, contents)
    reply = strip_urls(result["text"])
    cards = mentioned_oreums(reply, oreums)
    links = unique_links(result["sources"])
    question = messages[-1]["text"]
    if wants_reviews(question):
        # 사용자가 말한 오름을 먼저, 없으면 답에 나온 첫 오름
        target = (asked_oreums(question, oreums) or cards)[:1]
        for o in target:
            links += review_search_links(o["name"])
    return {"reply": reply, "oreums": cards, "links": links}
