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

/** 이 위치가 지도 그림 안에 들어오는지 (내 위치가 제주 밖이면 그리지 않고 안내만) */
export function isOnMap(lat: number, lng: number): boolean {
  const p = project(lat, lng);
  return p.x >= 0 && p.x <= MAP_WIDTH && p.y >= 0 && p.y <= MAP_HEIGHT;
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

/**
 * 닫힌 도형의 테두리를 어디서나 같은 거리(distance)만큼 안쪽으로 들인 점들 (바느질 선).
 * shrink() 는 한 점을 기준으로 줄여서, 기준점(한라산)에서 먼 쪽일수록 테두리와 많이 벌어집니다.
 * 각 꼭짓점을 양옆 변의 안쪽 방향(법선)의 가운데로 옮기고, 뾰족한 곳에서 너무 멀리 가지 않게 제한합니다.
 */
export function inset(points: Point[], distance: number): Point[] {
  const n = points.length;
  if (n < 3) return points;
  // 화면 좌표(y 가 아래로)에서 넓이의 부호로 도는 방향을 알아내, 법선이 늘 안쪽을 향하게 합니다
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    area += a.x * b.y - b.x * a.y;
  }
  const side = area > 0 ? 1 : -1;
  const normal = (a: Point, b: Point) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: (-dy / len) * side, y: (dx / len) * side };
  };
  return points.map((p, i) => {
    const n1 = normal(points[(i - 1 + n) % n], p);
    const n2 = normal(p, points[(i + 1) % n]);
    const bx = n1.x + n2.x;
    const by = n1.y + n2.y;
    const len = Math.hypot(bx, by) || 1;
    // 두 변 모두에서 distance 만큼 떨어지려면 꺾인 정도만큼 더 가야 합니다 (최대 2배)
    const cos = Math.max(0.5, (bx * n1.x + by * n1.y) / len);
    const k = distance / cos / len;
    return { x: p.x + bx * k, y: p.y + by * k };
  });
}

/** 점들을 가운데 쪽으로 줄이기 (중산간 땅을 그릴 때) */
export function shrink(points: Point[], center: Point, ratio: number): Point[] {
  return points.map((p) => ({ x: center.x + (p.x - center.x) * ratio, y: center.y + (p.y - center.y) * ratio }));
}
