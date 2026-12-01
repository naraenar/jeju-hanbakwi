import { describe, expect, it } from "vitest";
import {
  COASTLINE, HALLASAN, inset, isInsidePolygon, isOnMap, MAP_HEIGHT, MAP_WIDTH, project, smoothClosedPath, toPercent, UDO_COASTLINE,
} from "./jeju-map";

// 공공데이터 오름 가운데 동서남북 끝에 있는 오름들 (위도, 경도)
const EDGE_OREUMS: [number, number][] = [
  [33.308826, 126.172981], // 당산봉 (서쪽 끝)
  [33.54575, 126.677505], // 서우봉 (북쪽 끝)
  [33.200703, 126.289551], // 송악산 (남쪽 끝)
  [33.4593257, 126.9397981], // 성산일출봉 (동쪽 끝)
];

describe("project", () => {
  it("동쪽일수록 오른쪽, 북쪽일수록 위", () => {
    const west = project(33.4, 126.2);
    const east = project(33.4, 126.9);
    const north = project(33.5, 126.5);
    const south = project(33.25, 126.5);
    expect(east.x).toBeGreaterThan(west.x);
    expect(north.y).toBeLessThan(south.y);
  });

  it("해안선과 동서남북 끝의 오름이 지도 안에 들어온다", () => {
    const points = [...COASTLINE.map(([lat, lng]) => project(lat, lng)), ...EDGE_OREUMS.map(([lat, lng]) => project(lat, lng))];
    for (const p of points) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(MAP_WIDTH);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(MAP_HEIGHT);
    }
  });

  it("한라산은 지도 가운데쯤", () => {
    const { left, top } = toPercent(project(HALLASAN.lat, HALLASAN.lng));
    expect(left).toBeGreaterThan(40);
    expect(left).toBeLessThan(55);
    expect(top).toBeGreaterThan(45);
    expect(top).toBeLessThan(65);
  });
});

describe("smoothClosedPath", () => {
  it("닫힌 곡선을 만든다", () => {
    const d = smoothClosedPath([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }]);
    expect(d.startsWith("M0 0")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d.match(/C/g)).toHaveLength(3);
  });

  it("점이 3개보다 적으면 빈 문자열", () => {
    expect(smoothClosedPath([{ x: 0, y: 0 }])).toBe("");
  });
});

describe("우도", () => {
  const udo = UDO_COASTLINE.map(([lat, lng]) => project(lat, lng));
  const mainland = COASTLINE.map(([lat, lng]) => project(lat, lng));

  it("우도 오름 망동산(OpenStreetMap 위치)은 우도 그림 안, 본섬 그림 밖", () => {
    const mangdongsan = project(33.497996, 126.962345);
    expect(isInsidePolygon(mangdongsan, udo)).toBe(true);
    expect(isInsidePolygon(mangdongsan, mainland)).toBe(false);
  });

  it("우도는 본섬과 겹치지 않고 지도 안에 있다", () => {
    for (const p of udo) {
      expect(isInsidePolygon(p, mainland)).toBe(false);
      expect(p.x).toBeLessThan(MAP_WIDTH);
      expect(p.y).toBeGreaterThan(0);
    }
  });

  it("성산일출봉은 본섬 그림 안", () => {
    expect(isInsidePolygon(project(33.4593257, 126.9397981), mainland)).toBe(true);
  });
});

describe("inset (바느질 선)", () => {
  // 점에서 다각형 테두리까지 가장 짧은 거리
  const distanceToEdge = (p: { x: number; y: number }, poly: { x: number; y: number }[]) =>
    Math.min(
      ...poly.map((a, i) => {
        const b = poly[(i + 1) % poly.length];
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2)));
        return Math.hypot(p.x - (a.x + t * (b.x - a.x)), p.y - (a.y + t * (b.y - a.y)));
      }),
    );

  it("네모를 10만큼 들이면 각 변에서 10씩 안쪽", () => {
    const square = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }];
    const inner = inset(square, 10).map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }));
    expect(inner).toEqual([{ x: 10, y: 10 }, { x: 90, y: 10 }, { x: 90, y: 90 }, { x: 10, y: 90 }]);
  });

  it("도는 방향이 반대여도 안쪽으로", () => {
    const square = [{ x: 0, y: 0 }, { x: 0, y: 100 }, { x: 100, y: 100 }, { x: 100, y: 0 }];
    for (const p of inset(square, 10)) expect(isInsidePolygon(p, square)).toBe(true);
  });

  it("제주 해안선: 모든 점이 섬 안이고, 해안에서 거의 같은 간격(한라산 기준으로 줄이던 때와 달리)", () => {
    const coast = COASTLINE.map(([lat, lng]) => project(lat, lng));
    const inner = inset(coast, 9);
    const gaps = inner.map((p) => distanceToEdge(p, coast));
    for (const p of inner) expect(isInsidePolygon(p, coast)).toBe(true);
    expect(Math.min(...gaps)).toBeGreaterThan(6);
    expect(Math.max(...gaps)).toBeLessThan(12);
  });
});

describe("isOnMap (내 위치를 지도에 그릴지)", () => {
  it("제주 시내 · 성산 · 우도 · 모슬포는 지도 안", () => {
    expect(isOnMap(33.4996, 126.5312)).toBe(true); // 제주시청 근처
    expect(isOnMap(33.4581, 126.9426)).toBe(true); // 성산일출봉
    expect(isOnMap(33.5, 126.96)).toBe(true); // 우도
    expect(isOnMap(33.2165, 126.2517)).toBe(true); // 모슬포
  });
  it("서울 · 부산 · 마라도 남쪽 바다는 지도 밖", () => {
    expect(isOnMap(37.5665, 126.978)).toBe(false);
    expect(isOnMap(35.1796, 129.0756)).toBe(false);
    expect(isOnMap(32.9, 126.27)).toBe(false);
  });
});
