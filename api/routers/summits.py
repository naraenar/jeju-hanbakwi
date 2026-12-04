"""완등 주소 (/me/summits). 로그인한 사람만 씁니다.

get_current_user 가 토큰으로 확인해 준 user.id 만 씁니다. 화면이 보낸 사용자 ID 는 받지 않습니다.
여기서는 받아서 services/summits.py 에 넘기고 돌려주기만 합니다.
"""

from fastapi import APIRouter, Depends, HTTPException, Response

from auth import get_current_user
from repo import get_repo
from schemas import Summit, User
from services.summits import OreumNotFound, list_summits, mark_summit, unmark_summit

router = APIRouter(prefix="/me/summits", tags=["완등"])


@router.get("", response_model=list[Summit])
def get_my_summits(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """내가 완등한 오름 목록 (최근 순)"""
    return list_summits(user.id, repo)


@router.put("/{oreum_id}", response_model=Summit)
def put_summit(oreum_id: int, user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """완등 표시 (이미 했으면 그대로)"""
    try:
        return mark_summit(user.id, oreum_id, repo)
    except OreumNotFound:
        raise HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")


@router.delete("/{oreum_id}", status_code=204)
def delete_summit(oreum_id: int, user: User = Depends(get_current_user), repo=Depends(get_repo)):
    """완등 취소"""
    unmark_summit(user.id, oreum_id, repo)
    return Response(status_code=204)
