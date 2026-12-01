"""오름 주소: 목록, 상세. 누구나 볼 수 있습니다. (오롬)"""

from fastapi import APIRouter, Depends, HTTPException

from repo import get_repo
from schemas import Oreum, OreumList

router = APIRouter(tags=["오름"])


@router.get("/oreums", response_model=OreumList)
def list_oreums(repo=Depends(get_repo)):
    items = repo.list_oreums()
    return {"items": items, "total": len(items)}


@router.get("/oreums/{oreum_id}", response_model=Oreum)
def get_oreum(oreum_id: str, repo=Depends(get_repo)):
    oreum = repo.get_oreum(oreum_id)
    if oreum is None:
        raise HTTPException(status_code=404, detail="오름을 찾을 수 없습니다.")
    return oreum
