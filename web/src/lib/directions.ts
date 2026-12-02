// 카카오맵 길찾기 주소 만들기 (순수 함수, directions.test.ts)
// 주소 모양은 카카오 지도 API 안내(https://apis.map.kakao.com/web/guide/ "지도 URL")를 따릅니다. 좌표는 늘 위도, 경도 순서.
//   도착지만:        https://map.kakao.com/link/to/이름,위도,경도
//   출발지 + 도착지: https://map.kakao.com/link/from/이름,위도,경도/to/이름,위도,경도
//   (이동 수단은 정하지 않고 카카오맵에서 고르게 둡니다)
import { isOnMap } from "./jeju-map";
import type { Oreum } from "./oreum";

export type LatLng = { lat: number; lng: number };

/** 출발지로 적는 이름 */
export const START_NAME = "내 위치";

const KAKAO = "https://map.kakao.com";

/** 이름은 글자 그대로 쓰되 주소에 넣을 수 있게 바꿉니다 (빈칸 · 쉼표 · 한글) */
const place = (name: string, { lat, lng }: LatLng) => `${encodeURIComponent(name)},${lat},${lng}`;

/**
 * 오름 길찾기 주소.
 * - 오름 좌표가 있고 출발지(from)가 제주 지도 안이면: 출발지 → 오름
 * - 오름 좌표만 있으면: 오름까지 (출발지는 카카오맵이 정함)
 * - 오름 좌표가 없으면: 지역 + 이름으로 찾기
 * 제주 밖(서울 등)의 위치는 섬까지 길이 이어지지 않아 출발지로 쓰지 않습니다.
 */
export function directionsUrl(oreum: Pick<Oreum, "name" | "region" | "lat" | "lng">, from?: LatLng | null): string {
  if (oreum.lat === null || oreum.lng === null) {
    return `${KAKAO}/?q=${encodeURIComponent(`${oreum.region} ${oreum.name}`)}`;
  }
  const to = place(oreum.name, { lat: oreum.lat, lng: oreum.lng });
  if (from && isOnMap(from.lat, from.lng)) {
    return `${KAKAO}/link/from/${place(START_NAME, from)}/to/${to}`;
  }
  return `${KAKAO}/link/to/${to}`;
}

/** 길찾기에 출발지(내 위치)가 들어갔는지 — 화면 안내 문구용 */
export function usesStart(oreum: Pick<Oreum, "lat" | "lng">, from?: LatLng | null): boolean {
  return oreum.lat !== null && oreum.lng !== null && !!from && isOnMap(from.lat, from.lng);
}
