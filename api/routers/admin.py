"""관리자만 쓰는 주소 (/admin/...). docs/api.md 의 관리자 절.

모든 주소에 require_admin 을 붙입니다(로그인 안 했으면 401, 관리자가 아니면 403).
여기서는 받아서 services 에 넘기고 돌려주기만 합니다.
"""

from fastapi import APIRouter, Depends, HTTPException, Response

from auth import require_admin
from repo import get_repo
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
