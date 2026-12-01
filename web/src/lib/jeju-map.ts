// 제주 지도 일러스트의 좌표 계산. 위도·경도 → 지도 그림(viewBox) 좌표. (jeju-map.test.ts)
//
// 지도 그림은 가로 1000 × 세로 620 단위입니다. 화면 크기와 상관없이 이 단위로 그리고,
// 오름 아이콘은 이 좌표를 %로 바꿔 지도 위에 올립니다.

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 620;

// 지도가 보여 주는 범위. 가로·세로 비율은 제주 위도(약 33.4°)에서 실제 거리 비율에 맞췄습니다.
const LNG_MIN = 126.12;
const LAT_MAX = 33.6;
const LEFT = 50;
const TOP = 40;
const PX_PER_LNG = 900 / 0.86; // 경도 0.86° 를 900단위에
const PX_PER_LAT = PX_PER_LNG / Math.cos((33.4 * Math.PI) / 180); // 위도 1°는 경도 1°보다 김

export type Point = { x: number; y: number };

/** 위도·경도 → 지도 좌표 */
export function project(lat: number, lng: number): Point {
  return {
    x: Math.round((LEFT + (lng - LNG_MIN) * PX_PER_LNG) * 10) / 10,
    y: Math.round((TOP + (LAT_MAX - lat) * PX_PER_LAT) * 10) / 10,
  };
}

/** 지도 좌표 → 지도 상자 안의 % (아이콘을 HTML 로 올릴 때) */
export function toPercent(point: Point): { left: number; top: number } {
  return {
    left: Math.round((point.x / MAP_WIDTH) * 10000) / 100,
    top: Math.round((point.y / MAP_HEIGHT) * 10000) / 100,
  };
}

/**
 * 제주 해안선을 대충 따라 찍은 점들 (위도, 경도). 서쪽 수월봉에서 시작해 시계 방향.
 * 동화책 그림이라 정확한 지도는 아니고, 섬 모양이 제주처럼 보일 정도입니다.
 */
export const COASTLINE: [number, number][] = [
  [33.295, 126.16], [33.34, 126.172], [33.395, 126.235], [33.425, 126.268],
  [33.465, 126.32], [33.49, 126.4], [33.512, 126.48], [33.518, 126.53],
  [33.54, 126.64], [33.558, 126.745], [33.545, 126.83], [33.52, 126.9],
  [33.472, 126.935], [33.458, 126.948], [33.43, 126.925], [33.385, 126.88],
  [33.322, 126.84], [33.282, 126.74], [33.25, 126.64], [33.238, 126.56],
  [33.232, 126.47], [33.238, 126.41], [33.228, 126.33], [33.2, 126.29],
  [33.215, 126.25], [33.25, 126.19],
];

/**
 * 우도 해안선 (위도, 경도). 성산 앞바다의 작은 섬으로, 망동산 같은 우도 오름이 바다 위에 떠 보이지 않게 그립니다.
 * 북쪽 끝에서 시작해 시계 방향. 본섬처럼 대략의 모양입니다.
 */
export const UDO_COASTLINE: [number, number][] = [
  [33.524, 126.952], [33.521, 126.963], [33.512, 126.97], [33.5, 126.972], [33.49, 126.967],
  [33.487, 126.958], [33.49, 126.947], [33.499, 126.94], [33.51, 126.939], [33.519, 126.944],
];

/** 점이 다각형 안에 있는지 (오름이 섬 그림 위에 놓이는지 확인할 때) */
export function isInsidePolygon(point: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (a.y > point.y !== b.y > point.y && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

/** 한라산 꼭대기 */
export const HALLASAN = { lat: 33.3617, lng: 126.5292 };

/**
 * 점들을 지나는 부드러운 닫힌 곡선(SVG path). 꼭짓점이 둥글어져 펠트를 오려 낸 듯 보입니다.
 * (Catmull-Rom 곡선을 베지어 곡선으로 바꾸는 흔한 방법)
 */
export function smoothClosedPath(points: Point[]): string {
  const n = points.length;
  if (n < 3) return "";
  const at = (i: number) => points[(i + n) % n];
  const f = (v: number) => Math.round(v * 10) / 10;
  let d = `M${f(at(0).x)} ${f(at(0).y)}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return `${d} Z`;
}

/** 점들을 가운데 쪽으로 줄이기 (안쪽 바느질 선, 중산간 땅을 그릴 때) */
export function shrink(points: Point[], center: Point, ratio: number): Point[] {
  return points.map((p) => ({ x: center.x + (p.x - center.x) * ratio, y: center.y + (p.y - center.y) * ratio }));
}
