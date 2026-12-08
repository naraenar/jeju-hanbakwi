"""테스트용 가짜 DB. repo.SupabaseRepo 와 같은 함수를 메모리 안에서 흉내 냅니다."""


def make_spot(spot_id: int, title: str, category: str, area: str, theme_tags: list[str], indoor: bool) -> dict:
    """필드는 schemas.Spot 과 같습니다."""
    return {
        "id": spot_id,
        "title": title,
        "category": category,
        "area": area,
        "address": f"제주특별자치도 {title}",
        "lat": 33.4,
        "lng": 126.5,
        "image_url": None,
        "image_credit": None,
        "image_source_url": None,
        "overview": f"{title} 소개 글입니다.",
        "one_liner": f"{title} 한 줄 소개입니다.",
        "theme_tags": theme_tags,
        "indoor": indoor,
    }


# 테스트 안에 직접 적은 관광지 12건
SPOTS = [
    make_spot(1, "성산일출봉", "관광지", "동부", ["바다", "오름", "사진"], False),
    make_spot(2, "만장굴", "관광지", "동부", [], True),
    make_spot(3, "협재해수욕장", "관광지", "서부", ["바다", "아이와"], False),
    make_spot(4, "천지연폭포", "관광지", "서귀포시", ["숲", "폭포"], False),
    make_spot(5, "오설록 티뮤지엄", "문화시설", "서부", ["박물관", "카페"], True),
    make_spot(6, "아쿠아플라넷 제주", "문화시설", "동부", ["아이와"], True),
    make_spot(7, "국립제주박물관", "문화시설", "제주시", ["박물관", "체험", "역사", "아이와"], True),
    make_spot(8, "사려니숲길", "관광지", "동부", ["숲"], False),
    make_spot(9, "새별오름", "관광지", "서부", ["오름"], False),
    make_spot(10, "카멜리아힐", "관광지", "서부", ["사진"], False),
    make_spot(11, "동문재래시장", "쇼핑", "제주시", ["시장"], False),
    make_spot(12, "흑돼지거리", "음식점", "제주시", [], False),
]


def make_oreum(oreum_id: int, name: str, area: str, relative_height: float, area_m2: float, elevation: float,
               lat: float | None = 33.47, region: str = "제주시 구좌읍") -> dict:
    """필드는 DB 의 oreums 칸과 같습니다. (난이도 · 거리 · 시간은 서버가 계산하므로 넣지 않습니다)"""
    return {
        "id": oreum_id,
        "name": name,
        "city": region.split()[0],
        "region": region,
        "area": area,
        "address": f"제주특별자치도 {region}",
        "lat": lat,
        "lng": None if lat is None else 126.82,
        "location_source": None if lat is None else "public",
        "elevation": elevation,
        "relative_height": relative_height,
        "area_m2": area_m2,
        "shape": "원형",
        "description": f"{name} 소개 글입니다.",
        "image_url": None,
        "image_credit": None,
        "image_source_url": None,
        "parking": None,
        "toilet": None,
        "restricted": False,
    }


# 테스트 안에 직접 적은 오름 5곳. 비고 · 면적 · 표고는 공공데이터의 실제 값입니다. (일부러 가나다순이 아니게 넣습니다)
OREUMS = [
    make_oreum(86, "다랑쉬", "동", 227, 800463, 382.4),                                        # 어려움
    make_oreum(30, "금오름", "서", 178, 613966, 427.5, region="제주시 한림읍"),                  # 어려움
    make_oreum(224, "용눈이오름", "동", 88, 404264, 247.8, region="제주시 구좌읍"),               # 쉬움
    make_oreum(214, "새별오름", "서", 119, 522216, 519.3, region="제주시 애월읍"),                # 보통
    make_oreum(265, "알오름", "동", 51, 128000, 145.9, lat=None, region="서귀포시 성산읍"),        # 쉬움, 위치 모름
]


# 지도 추천 2곳: 용눈이오름 억새, 다랑쉬 비행기 (비행기는 하나만)
MAP_SPOTS = [
    {"id": 1, "art": "grass", "oreum_id": 224, "tag": "억새 산책 추천", "title": "용눈이오름에 억새 보러 가요",
     "body": "은빛 억새가 일렁여요.", "tip": "왕복 1시간쯤"},
    {"id": 2, "art": "plane", "oreum_id": 86, "tag": "비행기 구경", "title": "다랑쉬에서 비행기 봐요",
     "body": "비행기가 보여요.", "tip": "30분이면 올라요"},
]

def _public(oreum: dict) -> dict:
    return {k: v for k, v in oreum.items() if k != "hidden"}


class FakeRepo:
    def __init__(self):
        self.spots = [dict(spot) for spot in SPOTS]
        self.oreums = [dict(oreum) for oreum in OREUMS]
        self.deleted_users = []
        self.summits = []   # {user_id, oreum_id, created_at}
        self.reviews = []   # DB 의 reviews 칸 그대로 (user_id 포함)
        self.storage = {}   # 사진 보관함 흉내: 경로 → (내용, 종류)
        self.admins = set()   # admins 표의 이메일 (소문자)
        self.admin_rows = {}  # 이메일 → admins 표 한 줄
        # 지도 추천: 011_map_spots.sql 이 처음 넣는 것처럼 (가짜 오름 5곳 중 있는 것으로)
        self.map_spots = [dict(spot) for spot in MAP_SPOTS]

    def list_spots(self, page=1, size=20):
        start = (page - 1) * size
        return self.spots[start : start + size], len(self.spots)

    def get_spot(self, spot_id):
        return next((s for s in self.spots if s["id"] == spot_id), None)

    # 진짜 repo 처럼 숨긴 오름은 빼고, 누구나 보는 쪽에는 hidden 칸을 내보내지 않습니다.
    def list_oreums(self):
        shown = [_public(o) for o in self.oreums if not o.get("hidden")]
        return sorted(shown, key=lambda o: o["id"])   # 진짜 repo 처럼 연번 순 (이름 정렬은 서버 일)

    def get_oreum(self, oreum_id):
        found = next((o for o in self.oreums if o["id"] == oreum_id and not o.get("hidden")), None)
        return _public(found) if found else None

    def list_all_oreums(self):
        return [{**o, "hidden": bool(o.get("hidden"))} for o in sorted(self.oreums, key=lambda o: o["id"])]

    def get_oreum_any(self, oreum_id):
        found = next((o for o in self.oreums if o["id"] == oreum_id), None)
        return {**found, "hidden": bool(found.get("hidden"))} if found else None

    def insert_oreum(self, fields):
        row = {"hidden": False, **fields}
        self.oreums.append(row)
        return dict(row)

    def update_oreum(self, oreum_id, fields):
        found = next((o for o in self.oreums if o["id"] == oreum_id), None)
        if found is None:
            return None
        found.update(fields)
        return dict(found)

    # ---------- 지도 추천 ----------
    def list_map_spots(self):
        return [dict(m) for m in sorted(self.map_spots, key=lambda m: m["id"])]

    def get_map_spot(self, spot_id):
        found = next((m for m in self.map_spots if m["id"] == spot_id), None)
        return dict(found) if found else None

    def insert_map_spot(self, fields):
        row = {"id": max((m["id"] for m in self.map_spots), default=0) + 1, **fields}
        self.map_spots.append(row)
        return dict(row)

    def update_map_spot(self, spot_id, fields):
        found = next((m for m in self.map_spots if m["id"] == spot_id), None)
        if found is None:
            return None
        found.update(fields)
        return dict(found)

    def delete_map_spot(self, spot_id):
        self.map_spots = [m for m in self.map_spots if m["id"] != spot_id]

    # ---------- 완등 ----------
    # 진짜 DB 처럼 user_id 로 거르고, 같은 사람 · 같은 오름은 한 줄만 둡니다.
    _clock = 0   # created_at 을 차례대로 늘려 "최근 순"을 흉내 냅니다

    def list_summits(self, user_id):
        mine = [s for s in self.summits if s["user_id"] == user_id]
        return [{"oreum_id": s["oreum_id"], "created_at": s["created_at"]} for s in sorted(mine, key=lambda s: s["created_at"], reverse=True)]

    def add_summit(self, user_id, oreum_id):
        found = next((s for s in self.summits if s["user_id"] == user_id and s["oreum_id"] == oreum_id), None)
        if not found:
            self._clock += 1
            found = {"user_id": user_id, "oreum_id": oreum_id, "created_at": f"2026-12-04T00:00:{self._clock:02d}+00:00"}
            self.summits.append(found)
        return {"oreum_id": found["oreum_id"], "created_at": found["created_at"]}

    def remove_summit(self, user_id, oreum_id):
        self.summits = [s for s in self.summits if not (s["user_id"] == user_id and s["oreum_id"] == oreum_id)]
        # 진짜 DB 의 on delete cascade 흉내: 완등을 지우면 그 오름의 내 리뷰도 지움
        self.delete_review(user_id, oreum_id)

    def has_summit(self, user_id, oreum_id):
        return any(s["user_id"] == user_id and s["oreum_id"] == oreum_id for s in self.summits)

    # ---------- 리뷰 ----------
    @staticmethod
    def _public(row):
        return {k: v for k, v in row.items() if k != "user_id"}   # 진짜 repo 처럼 user_id 칸은 빼고

    def list_reviews(self, oreum_id, limit, offset=0):
        rows = sorted((r for r in self.reviews if r["oreum_id"] == oreum_id), key=lambda r: (r["created_at"], r["id"]), reverse=True)
        return [self._public(r) for r in rows[offset:offset + limit]], len(rows)

    def list_user_reviews(self, user_id, limit):
        rows = sorted((r for r in self.reviews if r["user_id"] == user_id), key=lambda r: r["created_at"], reverse=True)
        return [self._public(r) for r in rows[:limit]]

    def get_review(self, user_id, oreum_id):
        row = next((r for r in self.reviews if r["user_id"] == user_id and r["oreum_id"] == oreum_id), None)
        return self._public(row) if row else None

    def save_review(self, user_id, oreum_id, fields):
        # 진짜 DB 의 규칙 흉내: 완등한 오름에만(외래 키)
        if not self.has_summit(user_id, oreum_id):
            raise RuntimeError("완등 기록이 없음 (가짜 외래 키)")
        row = next((r for r in self.reviews if r["user_id"] == user_id and r["oreum_id"] == oreum_id), None)
        if row is None:
            self._clock += 1
            made = f"2026-12-04T00:01:{self._clock:02d}+00:00"
            # 진짜 DB 처럼 처음에는 created_at · updated_at 이 같은 기본값
            row = {"id": len(self.reviews) + 1, "user_id": user_id, "oreum_id": oreum_id, "photos": [],
                   "created_at": made, "updated_at": made}
            self.reviews.append(row)
        row.update(fields)
        return self._public(row)

    def delete_review(self, user_id, oreum_id):
        self.reviews = [r for r in self.reviews if not (r["user_id"] == user_id and r["oreum_id"] == oreum_id)]

    def get_review_by_id(self, review_id):
        row = next((r for r in self.reviews if r["id"] == review_id), None)
        return self._public(row) if row else None

    def delete_review_by_id(self, review_id):
        self.reviews = [r for r in self.reviews if r["id"] != review_id]

    def list_user_photo_paths(self, user_id):
        return [p for r in self.reviews if r["user_id"] == user_id for p in r.get("photos", [])]

    # ---------- 사진 보관함 ----------
    fail_upload = False   # True 로 두면 "보관함에 넣지 못함"을 흉내 냅니다

    def upload_photo(self, path, data, content_type):
        if self.fail_upload:
            raise RuntimeError("보관함에 넣지 못함 (가짜)")
        self.storage[path] = (data, content_type)

    def remove_photos(self, paths):
        for path in paths:
            self.storage.pop(path, None)

    def photo_url(self, path):
        return f"https://storage.test/review-photos/{path}"

    # ---------- 관리자 ----------
    def is_admin_email(self, email):
        return email in self.admins

    # admins 는 이메일 집합으로 두고(1단계 테스트가 .add 로 넣음), 넣은 사람 · 순서는 따로 적습니다
    def list_admins(self):
        rows = [self.admin_rows.get(e) or {"email": e, "added_by": "", "created_at": "2026-12-07T00:00:00+00:00"} for e in self.admins]
        return sorted(rows, key=lambda r: r["created_at"])

    def add_admin(self, email, added_by):
        row = {"email": email, "added_by": added_by, "created_at": f"2026-12-07T00:00:{len(self.admin_rows):02d}+00:00"}
        self.admins.add(email)
        self.admin_rows[email] = row
        return row

    def remove_admin(self, email):
        self.admins.discard(email)
        self.admin_rows.pop(email, None)

    # ---------- 탈퇴 ----------
    # 진짜 DB 에서는 계정을 지우면 찜 · 일정이 함께 지워집니다(on delete cascade). 가짜는 지운 ID 만 적어 둡니다.
    fail_delete = False   # True 로 두면 "지우지 못함"을 흉내 냅니다

    def delete_user(self, user_id):
        if self.fail_delete:
            raise RuntimeError("계정을 지우지 못함 (가짜)")
        self.deleted_users.append(user_id)
