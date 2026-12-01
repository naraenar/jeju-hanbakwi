import { describe, expect, it } from "vitest";
import {
  COASTLINE, HALLASAN, isInsidePolygon, MAP_HEIGHT, MAP_WIDTH, project, smoothClosedPath, toPercent, UDO_COASTLINE,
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
