"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(page, size) → (목록, 전체 개수)
  get_spot(spot_id) → 한 곳 또는 None
  list_oreums() → 오름 전체 목록 (연번 순, DB 칸 그대로, 숨긴 오름은 빼고)
  get_oreum(oreum_id) → 한 곳 또는 None (숨긴 오름도 None)
  list_all_oreums() → 숨긴 것까지 오름 전부 + hidden 칸 (관리자용)
  get_oreum_any(oreum_id) → 숨긴 것까지 한 곳 + hidden 칸 또는 None (관리자용)
  insert_oreum(fields) → 넣은 한 줄 (fields 에 id 포함)
  update_oreum(oreum_id, fields) → 고친 한 줄 또는 None
  list_map_spots() → 지도 추천 전부 (먼저 넣은 순)
  get_map_spot(spot_id) → 한 줄 또는 None
  insert_map_spot(fields) → 넣은 한 줄
  update_map_spot(spot_id, fields) → 고친 한 줄 또는 None
  delete_map_spot(spot_id) → 지우기 (없어도 조용히 끝남)
  delete_user(user_id) → 로그인 계정 지우기 (탈퇴, 실패하면 예외)
  is_admin_email(email) → admins 표에 있는 이메일인지 (소문자로 받음)
  list_admins() → admins 표 전부 (먼저 넣은 순)
  add_admin(email, added_by) → 넣은 한 줄
  remove_admin(email) → 지우기 (없어도 조용히 끝남)
  list_summits(user_id) → 내 완등 목록 (최근 순, {oreum_id, created_at})
  add_summit(user_id, oreum_id) → 완등 한 줄 (이미 있으면 처음 것 그대로)
  remove_summit(user_id, oreum_id) → 완등 지우기 (없어도 조용히 끝남, 그 오름의 내 리뷰도 DB 가 함께 지움)
  has_summit(user_id, oreum_id) → 완등했는지
  list_reviews(oreum_id, limit, offset) → (그 오름의 리뷰 묶음, 전체 개수) (최신순, user_id 칸은 빼고)
  get_review(user_id, oreum_id) → 내 리뷰 또는 None
  list_user_reviews(user_id, limit) → 내가 쓴 리뷰 전부 (최신순)
  save_review(user_id, oreum_id, fields) → 쓰기 · 고치기 뒤의 리뷰 (created_at 은 처음 것 그대로)
  delete_review(user_id, oreum_id) → 내 리뷰 지우기 (없어도 조용히 끝남)
  get_review_by_id(review_id) → 리뷰 한 줄 또는 None (관리자용)
  delete_review_by_id(review_id) → 리뷰 지우기 (관리자용, 없어도 조용히 끝남)
  list_user_photo_paths(user_id) → 내 리뷰들의 사진 경로 전부 (탈퇴할 때 지우려고)
  upload_photo(path, data, content_type) → 사진을 보관함에 넣기 (실패하면 예외)
  remove_photos(paths) → 사진을 보관함에서 지우기 (실패하면 예외)
  photo_url(path) → 누구나 열 수 있는 사진 주소
"""

from datetime import datetime, timezone
from functools import lru_cache

from supabase import Client, create_client

from config import settings


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, page=1, size=20):
        """관광지를 id 순서로 쪽을 나눠 돌려줍니다. → (목록, 전체 개수)"""
        query = self.db.table("spots").select("*", count="exact")
        start = (page - 1) * size
        result = query.order("id").range(start, start + size - 1).execute()
        return result.data, result.count or 0

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 오름 (오롬) ----------
    # 오름은 수백 곳이라 쪽을 나누지 않고 한 번에 돌려줍니다. (거르기 · 정렬 · 난이도 계산은 services/oreums.py)
    # DB 의 글자 정렬 규칙(collation)은 한글 가나다순이 아닐 수 있어서, 이름 정렬은 서버에서 합니다.
    _OREUM_COLUMNS = (
        "id, name, city, region, area, address, lat, lng, location_source, elevation, relative_height, area_m2, shape,"
        " description, image_url, image_credit, image_source_url, parking, toilet, restricted"
    )

    # 관리자가 숨긴 오름(hidden)은 누구나 보는 목록 · 상세 · 완등 · 리뷰에서 없는 오름처럼 다룹니다. (010_oreums_hidden.sql)
    def list_oreums(self):
        result = self.db.table("oreums").select(self._OREUM_COLUMNS).eq("hidden", False).order("id").execute()
        return result.data

    def get_oreum(self, oreum_id: int):
        result = (
            self.db.table("oreums").select(self._OREUM_COLUMNS)
            .eq("id", oreum_id).eq("hidden", False).limit(1).execute()
        )
        return result.data[0] if result.data else None

    def list_all_oreums(self):
        return self.db.table("oreums").select(self._OREUM_COLUMNS + ", hidden").order("id").execute().data

    def get_oreum_any(self, oreum_id: int):
        result = self.db.table("oreums").select(self._OREUM_COLUMNS + ", hidden").eq("id", oreum_id).limit(1).execute()
        return result.data[0] if result.data else None

    def insert_oreum(self, fields: dict):
        return self.db.table("oreums").insert(fields).execute().data[0]

    def update_oreum(self, oreum_id: int, fields: dict):
        # updated_at 은 DB 가 스스로 바꾸지 않아서(트리거 없음) 여기서 함께 적습니다.
        result = self.db.table("oreums").update({**fields, "updated_at": datetime.now(timezone.utc).isoformat()}).eq("id", oreum_id).execute()
        return result.data[0] if result.data else None

    # ---------- 지도 추천 (오롬, 011_map_spots.sql) ----------
    _MAP_SPOT_COLUMNS = "id, art, oreum_id, tag, title, body, tip"

    def list_map_spots(self):
        return self.db.table("map_spots").select(self._MAP_SPOT_COLUMNS).order("id").execute().data

    def get_map_spot(self, spot_id: int):
        result = self.db.table("map_spots").select(self._MAP_SPOT_COLUMNS).eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    def insert_map_spot(self, fields: dict):
        return self.db.table("map_spots").insert(fields).execute().data[0]

    def update_map_spot(self, spot_id: int, fields: dict):
        result = self.db.table("map_spots").update(fields).eq("id", spot_id).execute()
        return result.data[0] if result.data else None

    def delete_map_spot(self, spot_id: int):
        self.db.table("map_spots").delete().eq("id", spot_id).execute()

    # ---------- 완등 (오롬) ----------
    # 서버는 비밀 키로 접속해 RLS 를 건너뜁니다. 그래서 모든 질의에 user_id 조건을 직접 붙입니다(남의 기록을 건드리지 않게).
    def list_summits(self, user_id: str):
        result = (
            self.db.table("summits").select("oreum_id, created_at")
            .eq("user_id", user_id).order("created_at", desc=True).execute()
        )
        return result.data

    def add_summit(self, user_id: str, oreum_id: int):
        # 이미 있으면 그대로 두고(ignore_duplicates) 다시 읽어, 두 번 눌러도 처음 완등한 때가 바뀌지 않게 합니다.
        self.db.table("summits").upsert(
            {"user_id": user_id, "oreum_id": oreum_id}, on_conflict="user_id,oreum_id", ignore_duplicates=True
        ).execute()
        result = (
            self.db.table("summits").select("oreum_id, created_at")
            .eq("user_id", user_id).eq("oreum_id", oreum_id).limit(1).execute()
        )
        return result.data[0]

    def remove_summit(self, user_id: str, oreum_id: int):
        self.db.table("summits").delete().eq("user_id", user_id).eq("oreum_id", oreum_id).execute()

    def has_summit(self, user_id: str, oreum_id: int) -> bool:
        result = (
            self.db.table("summits").select("oreum_id")
            .eq("user_id", user_id).eq("oreum_id", oreum_id).limit(1).execute()
        )
        return bool(result.data)

    # ---------- 리뷰 (오롬) ----------
    # 공개 목록은 user_id 를 빼고 읽습니다(누가 썼는지는 닉네임 · 아이콘으로만).
    _REVIEW_COLUMNS = "id, oreum_id, author_nickname, author_icon, body, photos, created_at, updated_at"

    def list_reviews(self, oreum_id: int, limit: int, offset: int = 0):
        # count="exact": 이번 묶음과 함께 전체 개수도 받습니다(화면의 "리뷰 N").
        # 같은 시각에 쓴 리뷰가 묶음 경계에서 겹치거나 빠지지 않게 id 로 한 번 더 정렬합니다.
        result = (
            self.db.table("reviews").select(self._REVIEW_COLUMNS, count="exact")
            .eq("oreum_id", oreum_id).order("created_at", desc=True).order("id", desc=True)
            .range(offset, offset + limit - 1).execute()
        )
        return result.data, result.count or 0

    def get_review(self, user_id: str, oreum_id: int):
        result = (
            self.db.table("reviews").select(self._REVIEW_COLUMNS)
            .eq("user_id", user_id).eq("oreum_id", oreum_id).limit(1).execute()
        )
        return result.data[0] if result.data else None

    def list_user_reviews(self, user_id: str, limit: int):
        result = (
            self.db.table("reviews").select(self._REVIEW_COLUMNS)
            .eq("user_id", user_id).order("created_at", desc=True).limit(limit).execute()
        )
        return result.data

    def save_review(self, user_id: str, oreum_id: int, fields: dict):
        # 같은 사람 · 같은 오름이면 고치기(넘긴 칸만 바뀌고 created_at 은 그대로)
        self.db.table("reviews").upsert(
            {"user_id": user_id, "oreum_id": oreum_id, **fields}, on_conflict="user_id,oreum_id"
        ).execute()
        return self.get_review(user_id, oreum_id)

    def delete_review(self, user_id: str, oreum_id: int):
        self.db.table("reviews").delete().eq("user_id", user_id).eq("oreum_id", oreum_id).execute()

    # 관리자만 씁니다(routers/admin.py → require_admin). 그래서 user_id 조건이 없습니다.
    def get_review_by_id(self, review_id: int):
        result = self.db.table("reviews").select(self._REVIEW_COLUMNS).eq("id", review_id).limit(1).execute()
        return result.data[0] if result.data else None

    def delete_review_by_id(self, review_id: int):
        self.db.table("reviews").delete().eq("id", review_id).execute()

    def list_user_photo_paths(self, user_id: str) -> list[str]:
        result = self.db.table("reviews").select("photos").eq("user_id", user_id).execute()
        return [path for row in result.data for path in (row.get("photos") or [])]

    # ---------- 리뷰 사진 (Supabase Storage) ----------
    # DB 에는 보관함 안의 경로("사용자/오름/이름.jpg")만 두고, 화면에는 공개 주소로 바꿔 줍니다.
    PHOTO_BUCKET = "review-photos"

    def upload_photo(self, path: str, data: bytes, content_type: str):
        self.db.storage.from_(self.PHOTO_BUCKET).upload(path, data, {"content-type": content_type, "upsert": "false"})

    def remove_photos(self, paths: list[str]):
        if paths:
            self.db.storage.from_(self.PHOTO_BUCKET).remove(paths)

    def photo_url(self, path: str) -> str:
        # 공개 보관함의 주소 모양은 정해져 있어 직접 만듭니다(Supabase 에 묻지 않아도 됨)
        return f"{settings.supabase_url}/storage/v1/object/public/{self.PHOTO_BUCKET}/{path}"

    # ---------- 관리자 ----------
    def is_admin_email(self, email: str) -> bool:
        result = self.db.table("admins").select("email").eq("email", email).limit(1).execute()
        return bool(result.data)

    def list_admins(self):
        return self.db.table("admins").select("email, added_by, created_at").order("created_at").execute().data

    def add_admin(self, email: str, added_by: str):
        return self.db.table("admins").insert({"email": email, "added_by": added_by}).execute().data[0]

    def remove_admin(self, email: str):
        self.db.table("admins").delete().eq("email", email).execute()

    # ---------- 탈퇴 ----------
    def delete_user(self, user_id: str):
        """로그인 계정을 지웁니다. 비밀 키(service_role)로만 할 수 있어 화면이 아니라 서버가 합니다.
        찜(favorites) · 일정(trips)은 auth.users 를 on delete cascade 로 가리켜 DB 가 함께 지웁니다.
        실패하면 예외가 납니다."""
        self.db.auth.admin.delete_user(user_id)


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
