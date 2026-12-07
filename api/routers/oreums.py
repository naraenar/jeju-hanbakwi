"""오름 주소: 목록(검색 · 거르기), 상세, 난이도별 코스. 누구나 볼 수 있습니다. (오롬)"""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query

from repo import get_repo
from schemas import CourseList, MapSpot, Oreum, OreumList
from services import map_spots
from services import oreums as oreum_service

router = APIRouter(tags=["오름"])


@router.get("/oreums", response_model=OreumList)
def list_oreums(
    q: str = Query(default="", max_length=50),
    area: Literal["동", "서", "남", "북", "중산간"] | None = None,
    difficulty: Literal["easy", "normal", "hard"] | None = None,
    repo=Depends(get_repo),
):
    items = oreum_service.list_oreums(repo, q=q, area=area, difficulty=difficulty)
    return {"items": items, "total": len(items)}


@router.get("/oreums/{oreum_id}", response_model=Oreum)
def get_oreum(oreum_id: int, repo=Depends(get_repo)):
    oreum = oreum_service.get_oreum(repo, oreum_id)
    if oreum is None:
        raise HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")
    return oreum


@router.get("/oreum-courses", response_model=CourseList)
def oreum_courses(repo=Depends(get_repo)):
    return {"levels": oreum_service.courses(repo)}


@router.get("/map-spots", response_model=list[MapSpot])
def list_map_spots(repo=Depends(get_repo)):
    """지도 장식(억새 · 말 · 동백꽃 · 비행기)을 누르면 뜨는 오름 추천"""
    return map_spots.list_public(repo)
