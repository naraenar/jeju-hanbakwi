// 지도 위 장식 겸 추천: 용눈이오름 곁 억새(바람에 흔들림), 따라비 곁 말(살짝씩 걸어다님).
// 누르면 그 오름을 권하는 펠트 카드를 띄웁니다 (components/SilverGrass.tsx · FeltHorse.tsx · MapSpotCard.tsx).
// 이름은 오름 자료에 적힌 그대로 찾습니다. 사라봉 동백꽃은 lib/camellia.ts 에 따로 있습니다.

export const SILVER_GRASS_SPOT_NAME = "용눈이오름";
export const HORSE_SPOT_NAME = "따라비";

/** 목록에서 이름이 꼭 맞는 오름 찾기 (자료에 없으면 null — 지도에 그리지 않습니다) */
export function findSpotByName<T>(items: T[], nameOf: (item: T) => string, name: string): T | null {
  return items.find((item) => nameOf(item) === name) ?? null;
}
