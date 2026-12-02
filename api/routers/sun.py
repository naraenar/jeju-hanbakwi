"""해돋이 · 해넘이 주소 (일출 · 일몰 명소 추천). 누구나 볼 수 있습니다."""

from fastapi import APIRouter, Depends, HTTPException

from deps import get_sun_times_service
from schemas import SunTimes
from services.sun_times import SunTimesUnavailable

router = APIRouter(tags=["해돋이 · 해넘이"])


@router.get("/sun-times", response_model=SunTimes)
def sun_times(get_sun_times=Depends(get_sun_times_service)):
    try:
        return get_sun_times()
    except SunTimesUnavailable:
        raise HTTPException(status_code=503, detail="해돋이 · 해넘이 정보를 잠시 가져올 수 없습니다.")
