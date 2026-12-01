// 지도 확대·이동 계산 (순수 함수, map-view.test.ts)
//
// "지금 보이는 창"을 지도 좌표(1000 × 620 단위)로 들고 있습니다: 왼쪽 위 (x, y) 와 배율 scale.
// 배율이 2면 지도의 절반 너비(500 × 310)가 화면을 채웁니다. SVG 는 이 창을 viewBox 로 그대로 쓰고,
// 오름 아이콘은 창 안의 % 자리에 올립니다.
import { MAP_HEIGHT, MAP_WIDTH, type Point } from "./jeju-map";

export type MapView = { x: number; y: number; scale: number };

export const MIN_SCALE = 1;
/** 휴대폰 폭(약 360px)에서도 1km 떨어진 오름(다랑쉬·아끈다랑쉬)이 따로 보이는 배율. 더 키우면 펠트 그림이 뭉개집니다 */
export const MAX_SCALE = 12;
/** 처음 모습: 섬 전체 */
export const FULL_VIEW: MapView = { x: 0, y: 0, scale: 1 };
/** + / − 버튼 한 번에 키우는 비율 */
export const ZOOM_STEP = 1.6;
/** 아이콘(약 34px)이 겹치지 않을 화면 거리(px). 이보다 가까운 오름은 "+2" 처럼 묶습니다 */
export const CLUSTER_PX = 36;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** 지금 창의 너비·높이 (지도 단위) */
export function viewSize(scale: number): { w: number; h: number } {
  return { w: MAP_WIDTH / scale, h: MAP_HEIGHT / scale };
}

/** 배율을 1~12 로, 창을 지도 밖으로 나가지 않게 맞춥니다 */
export function clampView(view: MapView): MapView {
  const scale = clamp(view.scale, MIN_SCALE, MAX_SCALE);
  const { w, h } = viewSize(scale);
  return { scale, x: clamp(view.x, 0, MAP_WIDTH - w), y: clamp(view.y, 0, MAP_HEIGHT - h) };
}

/** focus(지도 좌표)가 화면에서 제자리에 있도록 factor 배 확대(1보다 작으면 축소) */
export function zoomAt(view: MapView, factor: number, focus: Point): MapView {
  const scale = clamp(view.scale * factor, MIN_SCALE, MAX_SCALE);
  const before = viewSize(view.scale);
  const after = viewSize(scale);
  // focus 가 창의 몇 % 자리에 있었는지 그대로 지킵니다
  const fx = (focus.x - view.x) / before.w;
  const fy = (focus.y - view.y) / before.h;
  return clampView({ scale, x: focus.x - fx * after.w, y: focus.y - fy * after.h });
}

/** 창의 가운데를 기준으로 확대·축소 (+ / − 버튼) */
export function zoomCenter(view: MapView, factor: number): MapView {
  const { w, h } = viewSize(view.scale);
  return zoomAt(view, factor, { x: view.x + w / 2, y: view.y + h / 2 });
}

/** 창을 지도 단위로 (dx, dy) 만큼 옮깁니다 */
export function panBy(view: MapView, dx: number, dy: number): MapView {
  return clampView({ ...view, x: view.x + dx, y: view.y + dy });
}

/** 배율은 그대로 두고 point 가 가운데 오게 (목록에서 고른 오름이 창 밖에 있을 때) */
export function centerOn(view: MapView, point: Point): MapView {
  const { w, h } = viewSize(view.scale);
  return clampView({ ...view, x: point.x - w / 2, y: point.y - h / 2 });
}

/** 화면 상자 안의 자리(0~1 비율) → 지도 좌표 (마우스·손가락 자리를 지도 위 점으로) */
export function fractionToMap(view: MapView, fx: number, fy: number): Point {
  const { w, h } = viewSize(view.scale);
  return { x: view.x + fx * w, y: view.y + fy * h };
}

/** 지도 좌표 → 지도 상자 안의 % (아이콘을 올릴 자리) */
export function toViewPercent(view: MapView, point: Point): { left: number; top: number } {
  const { w, h } = viewSize(view.scale);
  return { left: ((point.x - view.x) / w) * 100, top: ((point.y - view.y) / h) * 100 };
}

/** 이 배율보다 작으면(섬 전체에 가까우면) 오름을 시·읍·면으로 묶어 이름과 함께 보여 줍니다 */
export const REGION_MODE_MAX_SCALE = 1.5;
/** 시·읍·면 묶음을 눌렀을 때 오름이 하나뿐이거나, 목록에서 고른 오름으로 갈 때의 배율 */
export const FOCUS_SCALE = 4;

/** 점들이 모두 들어오는 창 (시·읍·면 묶음을 누르면 그 지역으로). 가장자리에 padding 비율만큼 여유를 둡니다 */
export function fitView(points: Point[], padding = 0.15): MapView {
  if (points.length === 0) return FULL_VIEW;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const w = (maxX - minX) * (1 + 2 * padding);
  const h = (maxY - minY) * (1 + 2 * padding);
  // 점이 하나이거나 아주 좁게 모여 있으면 FOCUS_SCALE 로
  const scale = w < 1 && h < 1 ? FOCUS_SCALE : Math.min(MAP_WIDTH / Math.max(w, 1), MAP_HEIGHT / Math.max(h, 1), FOCUS_SCALE * 2);
  return centerOn(clampView({ x: 0, y: 0, scale }), { x: (minX + maxX) / 2, y: (minY + maxY) / 2 });
}

/** 지금 창 안에 있는 점인지 (창 밖 오름은 그리지 않습니다) */
export function isInView(view: MapView, point: Point): boolean {
  const { w, h } = viewSize(view.scale);
  return point.x >= view.x && point.x <= view.x + w && point.y >= view.y && point.y <= view.y + h;
}

/** SVG viewBox 글자 */
export function toViewBox(view: MapView): string {
  const { w, h } = viewSize(view.scale);
  return `${view.x} ${view.y} ${w} ${h}`;
}

/**
 * 묶음 거리(지도 단위). 화면에서 CLUSTER_PX 보다 가까우면 묶습니다.
 * 확대할수록 같은 화면 거리가 지도에서는 짧아져서, 가까운 오름도 따로따로 보입니다.
 */
export function clusterDistance(view: MapView, boxWidthPx: number): number {
  if (boxWidthPx <= 0) return 0;
  return (CLUSTER_PX * viewSize(view.scale).w) / boxWidthPx;
}
