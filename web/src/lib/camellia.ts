// 지도 위 동백꽃: 사라봉 곁에 바람에 흔들리는 펠트 동백꽃을 두고, 누르면 사라봉을 권하는 안내 카드를 띄웁니다
// (components/CamelliaFlower.tsx · CamelliaSpotCard.tsx). 이름은 오름 자료에 적힌 그대로 찾습니다.

export const CAMELLIA_SPOT_NAME = "사라봉";

/** 목록에서 동백꽃 오름 찾기 (자료에 없으면 null — 지도에 꽃을 그리지 않습니다) */
export function findCamelliaSpot<T>(items: T[], nameOf: (item: T) => string): T | null {
  return items.find((item) => nameOf(item) === CAMELLIA_SPOT_NAME) ?? null;
}
