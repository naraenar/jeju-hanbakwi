"""관리자만 쓰는 주소 (/admin/...). docs/api.md 의 관리자 절.

모든 주소에 require_admin 을 붙입니다(로그인 안 했으면 401, 관리자가 아니면 403).
여기서는 받아서 services 에 넘기고 돌려주기만 합니다.
"""

from fastapi import APIRouter, Depends, HTTPException, Response

from auth import require_admin
from repo import get_repo
from deps import get_chat_model
from schemas import (
    AdminAccount,
    AdminAdd,
    AdminList,
    AdminOreum,
    AdminOreumList,
    MapSpot,
    MapSpotDraft,
    MapSpotDraftRequest,
    MapSpotInput,
    OreumInput,
    User,
)
from services import admin_oreums, map_spots
from services.admin import (
    AdminAlready,
    AdminEmailInvalid,
    AdminNotFound,
    AdminNotRemovable,
    add_admin,
    list_admins,
    remove_admin,
)
from services.reviews import ReviewNotFound, delete_review_as_admin

router = APIRouter(prefix="/admin", tags=["관리자"], dependencies=[Depends(require_admin)])


@router.delete("/reviews/{review_id}", status_code=204)
def delete_any_review(review_id: int, repo=Depends(get_repo)):
    """아무 리뷰나 지우기 (사진도)"""
    try:
        delete_review_as_admin(review_id, repo)
    except ReviewNotFound:
        raise HTTPException(status_code=404, detail="리뷰를 찾을 수 없습니다.")
    return Response(status_code=204)


@router.get("/admins", response_model=AdminList)
def get_admins(repo=Depends(get_repo)):
    """관리자 목록 (주인은 owner 에 따로)"""
    return list_admins(repo)


@router.post("/admins", response_model=AdminAccount, status_code=201)
def post_admin(body: AdminAdd, user: User = Depends(require_admin), repo=Depends(get_repo)):
    """관리자 넣기. 넣은 사람은 토큰으로 확인한 나"""
    try:
        return add_admin(body.email, user, repo)
    except AdminEmailInvalid:
        raise HTTPException(status_code=422, detail="이메일 주소를 확인해 주세요.")
    except AdminAlready:
        raise HTTPException(status_code=409, detail="이미 관리자예요.")


@router.delete("/admins/{email}", status_code=204)
def delete_admin(email: str, user: User = Depends(require_admin), repo=Depends(get_repo)):
    """관리자 빼기 (주인 · 나 자신은 못 뺌)"""
    try:
        remove_admin(email, user, repo)
    except AdminNotRemovable as e:
        raise HTTPException(status_code=409, detail=str(e))
    except AdminNotFound:
        raise HTTPException(status_code=404, detail="관리자 목록에 없어요.")
    return Response(status_code=204)


@router.get("/oreums", response_model=AdminOreumList)
def get_all_oreums(repo=Depends(get_repo)):
    """오름 전부 (숨긴 것 포함)"""
    items = admin_oreums.list_all(repo)
    return {"items": items, "total": len(items)}


@router.post("/oreums", response_model=AdminOreum, status_code=201)
def post_oreum(body: OreumInput, repo=Depends(get_repo)):
    """오름 넣기 (번호는 서버가 정함)"""
    try:
        return admin_oreums.create(body.model_dump(), repo)
    except admin_oreums.OreumInvalid as e:
        raise HTTPException(status_code=422, detail=str(e))


@router.put("/oreums/{oreum_id}", response_model=AdminOreum)
def put_oreum(oreum_id: int, body: OreumInput, repo=Depends(get_repo)):
    """오름 정보 고치기"""
    try:
        return admin_oreums.update(oreum_id, body.model_dump(), repo)
    except admin_oreums.OreumInvalid as e:
        raise HTTPException(status_code=422, detail=str(e))
    except admin_oreums.OreumMissing:
        raise HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")


@router.delete("/oreums/{oreum_id}", status_code=204)
def hide_oreum(oreum_id: int, repo=Depends(get_repo)):
    """오름 숨기기 (지우지 않음 — 완등 · 리뷰를 지키려고)"""
    try:
        admin_oreums.set_hidden(oreum_id, True, repo)
    except admin_oreums.OreumMissing:
        raise HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")
    return Response(status_code=204)


@router.post("/oreums/{oreum_id}/restore", response_model=AdminOreum)
def restore_oreum(oreum_id: int, repo=Depends(get_repo)):
    """숨긴 오름 다시 보이기"""
    try:
        return admin_oreums.set_hidden(oreum_id, False, repo)
    except admin_oreums.OreumMissing:
        raise HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")


# ---------- 지도 추천 ----------
SPOT_MISSING = "지도 추천을 찾을 수 없어요."
PLANE_TAKEN = "비행기는 하나만 둘 수 있어요."
DRAFT_FAILED = "AI 초안을 만들지 못했어요. 직접 적어 주세요."


@router.get("/map-spots", response_model=list[MapSpot])
def get_all_map_spots(repo=Depends(get_repo)):
    """지도 추천 전부 (숨긴 오름의 것까지)"""
    return map_spots.list_all(repo)


@router.post("/map-spots/draft", response_model=MapSpotDraft)
def draft_map_spot(body: MapSpotDraftRequest, repo=Depends(get_repo), generate=Depends(get_chat_model)):
    """AI(Gemini) 문구 초안 — 저장하지 않음"""
    try:
        return map_spots.draft(body.art, body.oreum_id, repo, generate)
    except map_spots.OreumMissing:
        raise HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")
    except map_spots.DraftFailed as e:
        raise HTTPException(status_code=503 if e.unavailable else 502, detail=DRAFT_FAILED)


@router.post("/map-spots", response_model=MapSpot, status_code=201)
def post_map_spot(body: MapSpotInput, repo=Depends(get_repo)):
    """지도 추천 넣기"""
    try:
        return map_spots.create(body.model_dump(), repo)
    except map_spots.MapSpotInvalid as e:
        raise HTTPException(status_code=422, detail=str(e))
    except map_spots.PlaneTaken:
        raise HTTPException(status_code=409, detail=PLANE_TAKEN)


@router.put("/map-spots/{spot_id}", response_model=MapSpot)
def put_map_spot(spot_id: int, body: MapSpotInput, repo=Depends(get_repo)):
    """지도 추천 고치기"""
    try:
        return map_spots.update(spot_id, body.model_dump(), repo)
    except map_spots.MapSpotMissing:
        raise HTTPException(status_code=404, detail=SPOT_MISSING)
    except map_spots.MapSpotInvalid as e:
        raise HTTPException(status_code=422, detail=str(e))
    except map_spots.PlaneTaken:
        raise HTTPException(status_code=409, detail=PLANE_TAKEN)


@router.delete("/map-spots/{spot_id}", status_code=204)
def delete_map_spot(spot_id: int, repo=Depends(get_repo)):
    """지도 추천 지우기 (사용자 기록이 없어 정말 지움)"""
    try:
        map_spots.delete(spot_id, repo)
    except map_spots.MapSpotMissing:
        raise HTTPException(status_code=404, detail=SPOT_MISSING)
    return Response(status_code=204)
