"""리뷰 주소. 읽기(GET /oreums/{id}/reviews)는 누구나, 쓰기 · 고치기 · 지우기(/me/reviews)는 로그인한 사람만.

get_current_user 가 토큰으로 확인해 준 user.id 만 씁니다. 화면이 보낸 사용자 ID 는 받지 않습니다.
여기서는 받아서 services/reviews.py 에 넘기고 돌려주기만 합니다.
"""

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Response, UploadFile

from auth import get_current_user
from repo import get_repo
from schemas import Review, User
from services.reviews import (
    PHOTO_MAX_BYTES,
    REVIEW_LIST_LIMIT,
    NotSummited,
    PhotoUploadFailed,
    ReviewInvalid,
    ReviewNotFound,
    delete_review,
    get_my_review,
    list_my_reviews,
    list_reviews,
    save_review,
)
from services.summits import OreumNotFound

router = APIRouter(tags=["리뷰"])


def no_oreum() -> HTTPException:
    return HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")


@router.get("/oreums/{oreum_id}/reviews", response_model=list[Review])
def get_oreum_reviews(
    oreum_id: int,
    response: Response,
    limit: int = Query(REVIEW_LIST_LIMIT, ge=1, le=REVIEW_LIST_LIMIT),
    offset: int = Query(0, ge=0),
    repo=Depends(get_repo),
):
    """그 오름의 리뷰 한 묶음 (최신순, 로그인 없이). 전체 개수는 X-Total-Count 머리글 — 응답 모양(배열)은 옛 화면과 같게 둡니다"""
    try:
        items, total = list_reviews(oreum_id, repo, limit, offset)
    except OreumNotFound:
        raise no_oreum()
    response.headers["X-Total-Count"] = str(total)
    return items


@router.get("/me/reviews", response_model=list[Review])
def get_reviews_of_mine(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """내가 쓴 리뷰 전부 (최신순)"""
    return list_my_reviews(user.id, repo)


@router.get("/me/reviews/{oreum_id}", response_model=Review)
def get_review_of_mine(oreum_id: int, user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """그 오름에 내가 쓴 리뷰"""
    try:
        return get_my_review(user.id, oreum_id, repo)
    except ReviewNotFound:
        raise HTTPException(status_code=404, detail="아직 리뷰를 쓰지 않았어요.")


@router.put("/me/reviews/{oreum_id}", response_model=Review)
def put_review(
    oreum_id: int,
    body: str = Form(...),
    keep: list[str] = Form(default=[]),
    photos: list[UploadFile] = File(default=[]),
    user: User = Depends(get_current_user),
    repo=Depends(get_repo),
):
    """리뷰 쓰기 · 고치기 (multipart/form-data: body · keep · photos)"""
    # 파일은 내용만 꺼내 넘깁니다. 1MB 를 넘는지는 한 바이트 더 읽어 보면 알 수 있어, 큰 파일을 다 읽지 않습니다.
    files = [photo.file.read(PHOTO_MAX_BYTES + 1) for photo in photos if photo.filename]
    try:
        return save_review(user.id, user.metadata, oreum_id, body, repo, keep=keep, photos=files)
    except PhotoUploadFailed:
        raise HTTPException(status_code=502, detail="사진을 올리지 못했어요. 잠시 뒤 다시 시도해 주세요.")
    except ReviewInvalid as error:
        raise HTTPException(status_code=422, detail=str(error))
    except OreumNotFound:
        raise no_oreum()
    except NotSummited:
        raise HTTPException(status_code=409, detail="완등한 오름에만 리뷰를 쓸 수 있어요.")


@router.delete("/me/reviews/{oreum_id}", status_code=204)
def delete_review_of_mine(oreum_id: int, user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """리뷰 지우기"""
    delete_review(user.id, oreum_id, repo)
    return Response(status_code=204)
