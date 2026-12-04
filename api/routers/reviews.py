"""리뷰 주소. 읽기(GET /oreums/{id}/reviews)는 누구나, 쓰기 · 고치기 · 지우기(/me/reviews)는 로그인한 사람만.

get_current_user 가 토큰으로 확인해 준 user.id 만 씁니다. 화면이 보낸 사용자 ID 는 받지 않습니다.
여기서는 받아서 services/reviews.py 에 넘기고 돌려주기만 합니다.
"""

from fastapi import APIRouter, Depends, HTTPException, Response

from auth import get_current_user
from repo import get_repo
from schemas import Review, ReviewIn, User
from services.reviews import (
    NotSummited,
    ReviewInvalid,
    ReviewNotFound,
    delete_review,
    get_my_review,
    list_reviews,
    save_review,
)
from services.summits import OreumNotFound

router = APIRouter(tags=["리뷰"])


def no_oreum() -> HTTPException:
    return HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")


@router.get("/oreums/{oreum_id}/reviews", response_model=list[Review])
def get_oreum_reviews(oreum_id: int, repo=Depends(get_repo)):
    """그 오름의 리뷰 (최신순, 로그인 없이)"""
    try:
        return list_reviews(oreum_id, repo)
    except OreumNotFound:
        raise no_oreum()


@router.get("/me/reviews/{oreum_id}", response_model=Review)
def get_review_of_mine(oreum_id: int, user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """그 오름에 내가 쓴 리뷰"""
    try:
        return get_my_review(user.id, oreum_id, repo)
    except ReviewNotFound:
        raise HTTPException(status_code=404, detail="아직 리뷰를 쓰지 않았어요.")


@router.put("/me/reviews/{oreum_id}", response_model=Review)
def put_review(oreum_id: int, payload: ReviewIn, user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """리뷰 쓰기 · 고치기"""
    try:
        return save_review(user.id, user.metadata, oreum_id, payload.body, repo)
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
