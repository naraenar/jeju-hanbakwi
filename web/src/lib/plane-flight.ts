// 지도 위 펠트 비행기: 북쪽 바다에서 제주국제공항으로 날아오는 스톱모션 칸들. (plane-flight.test.ts)
//
// 스톱모션처럼 보이게 매끄럽게 미끄러지지 않고, 몇 칸의 자세(위치 · 기울기 · 크기)를 띄엄띄엄 찍어
// CSS 에서 step-end 로 한 칸씩 건너뛰게 합니다. 칸마다 조금씩 흔들려 손으로 옮겨 찍은 느낌을 냅니다.
import { project, type Point } from "./jeju-map";

/** 제주국제공항 (제주시 용담동) */
export const JEJU_AIRPORT = { lat: 33.507, lng: 126.493 };

/** 비행기가 처음 나타나는 곳: 지도 위쪽 바깥(북쪽 바다), 공항보다 조금 서쪽 */
export const PLANE_START: Point = { x: 360, y: -60 };

/** 한 칸의 자세. at 은 전체 반복 시간 가운데 몇 % 지점인지 */
export type PlaneFrame = { at: number; x: number; y: number; rotate: number; scale: number; opacity: number };

/** 공항에 가까워지며 작아지기 시작하는 지점 (가는 길의 몇 분의 몇) */
const SHRINK_FROM = 0.55;
/** 사라지기 직전 크기 */
const SMALLEST = 0.2;

const round = (v: number) => Math.round(v * 10) / 10;

/**
 * 비행기 스톱모션 칸들.
 * - 처음 count 칸은 from → to 를 고르게 나눈 자리, 칸마다 위아래로 살짝 흔들리고 좌우로 번갈아 기울어집니다.
 * - 가는 길의 55% 부터는 점점 작아지고, 공항 칸에서 사라집니다(opacity 0).
 * - flightShare(%) 뒤로는 반복 끝까지 보이지 않게 쉽니다.
 */
export function planeFrames(from: Point, to: Point, count = 18, flightShare = 40): PlaneFrame[] {
  // 그림은 코가 오른쪽(+x)을 보게 그렸으므로, 가는 방향의 각도만큼 돌립니다
  const heading = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  const frames: PlaneFrame[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const last = i === count - 1;
    // 흔들림은 정해진 무늬(i 로 계산)라 매번 같고 테스트할 수 있습니다. 공항 칸은 흔들지 않습니다
    const wobble = last ? 0 : i % 2 === 0 ? 1 : -1;
    const shrink = t <= SHRINK_FROM ? 1 : 1 - ((t - SHRINK_FROM) / (1 - SHRINK_FROM)) * (1 - SMALLEST);
    frames.push({
      at: round(t * flightShare),
      x: round(from.x + (to.x - from.x) * t + wobble * 1.5),
      y: round(from.y + (to.y - from.y) * t + (i % 3 === 1 ? -2.5 : 0)),
      rotate: round(heading + wobble * 4),
      scale: Math.round(shrink * 100) / 100,
      opacity: last ? 0 : 1,
    });
  }
  // 다음 반복 전까지 숨어 있기
  frames.push({ ...frames[count - 1], at: 100 });
  return frames;
}

/**
 * 칸들 → CSS @keyframes 글. SVG 안에서 px 는 지도 그림 단위입니다.
 * 숨은 칸은 visibility 도 hidden: 투명해도 누를 수 있으면, 쉬는 동안 공항 자리의 보이지 않는 비행기가 지도 누르기를 가로채서
 */
export function planeKeyframesCss(name: string, frames: PlaneFrame[]): string {
  const steps = frames.map(
    (f) =>
      `${f.at}%{transform:translate(${f.x}px,${f.y}px) rotate(${f.rotate}deg) scale(${f.scale});opacity:${f.opacity};visibility:${f.opacity ? "visible" : "hidden"}}`,
  );
  return `@keyframes ${name}{${steps.join("")}}`;
}

/** 비행기를 누르면 권하는 오름: 공항 바로 옆이라 이착륙이 가까이 보입니다 */
export const PLANE_SPOT_NAME = "도두봉";

/** 오름 목록에서 비행기 구경 오름 찾기 (자료가 없으면 null — 안내 카드에서 "지도에서 보기" 버튼만 뺍니다) */
export function findPlaneSpot<T extends { name: string }>(oreums: T[]): T | null {
  return oreums.find((o) => o.name === PLANE_SPOT_NAME) ?? null;
}

/** 비행기가 나타나는 간격(초). globals.css 의 .felt-plane 반복 시간과 같아야 합니다 */
export const PLANE_CYCLE_SECONDS = 60;
/** 한 번 날아오는 데 걸리는 시간(초). 나머지는 숨어서 쉽니다 */
export const PLANE_FLIGHT_SECONDS = 6.4;

/** 지도에 쓰는 비행 칸: 북쪽 바다 → 제주국제공항, 1분에 한 번 */
export function airportFlight(): PlaneFrame[] {
  const flightShare = (PLANE_FLIGHT_SECONDS / PLANE_CYCLE_SECONDS) * 100;
  return planeFrames(PLANE_START, project(JEJU_AIRPORT.lat, JEJU_AIRPORT.lng), 18, flightShare);
}
