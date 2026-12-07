"""관리자만 쓰는 주소 (/admin/...). docs/api.md 의 관리자 절.

모든 주소에 require_admin 을 붙입니다(로그인 안 했으면 401, 관리자가 아니면 403).
여기서는 받아서 services 에 넘기고 돌려주기만 합니다.
"""

from fastapi import APIRouter, Depends, HTTPException, Response

from auth import require_admin
from repo import get_repo
from schemas import AdminAccount, AdminAdd, AdminList, User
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
