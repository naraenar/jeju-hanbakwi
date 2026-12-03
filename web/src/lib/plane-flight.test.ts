import { describe, expect, it } from "vitest";
import { COASTLINE, isInsidePolygon, MAP_WIDTH, project } from "./jeju-map";
import {
  airportFlight, findPlaneSpot, JEJU_AIRPORT, PLANE_CYCLE_SECONDS, PLANE_FLIGHT_SECONDS, PLANE_START, planeFrames, planeKeyframesCss,
} from "./plane-flight";

describe("JEJU_AIRPORT", () => {
  it("제주시 북쪽 해안 가까이, 섬 그림 안이나 바로 곁에 있다", () => {
    const p = project(JEJU_AIRPORT.lat, JEJU_AIRPORT.lng);
    const coast = COASTLINE.map(([lat, lng]) => project(lat, lng));
    // 섬 북쪽(위쪽 1/3)이고, 가로로는 지도 가운데보다 왼쪽(제주시)
    expect(p.y).toBeLessThan(200);
    expect(p.x).toBeGreaterThan(350);
    expect(p.x).toBeLessThan(MAP_WIDTH / 2);
    // 해안선 그림은 대략이라 공항이 해안 바로 밖일 수 있어 10단위 아래 점으로 확인
    expect(isInsidePolygon({ x: p.x, y: p.y + 10 }, coast)).toBe(true);
  });
});

describe("planeFrames", () => {
  const to = { x: 440, y: 157 };
  const frames = planeFrames(PLANE_START, to, 10, 40);

  it("지도 위쪽 바깥에서 시작해 공항 자리에서 끝난다", () => {
    expect(frames[0].y).toBeLessThan(0);
    const landing = frames[9];
    expect(landing.x).toBeCloseTo(to.x, 0);
    expect(landing.y).toBeCloseTo(to.y, 0);
    expect(landing.at).toBe(40);
  });

  it("공항에 가까워질수록 작아지다가 사라진다", () => {
    expect(frames[0].scale).toBe(1);
    expect(frames[4].scale).toBe(1);
    for (let i = 5; i < 10; i++) expect(frames[i].scale).toBeLessThan(frames[i - 1].scale);
    expect(frames[9].scale).toBeCloseTo(0.2);
    expect(frames.slice(0, 9).every((f) => f.opacity === 1)).toBe(true);
    expect(frames[9].opacity).toBe(0);
  });

  it("칸마다 좌우로 번갈아 기울어진다 (스톱모션 흔들림)", () => {
    expect(frames[0].rotate).toBeGreaterThan(frames[1].rotate);
    expect(frames[2].rotate).toBeGreaterThan(frames[1].rotate);
  });

  it("마지막 칸(100%)까지 숨은 채로 쉰다", () => {
    expect(frames).toHaveLength(11);
    expect(frames[10]).toMatchObject({ at: 100, opacity: 0 });
  });
});

describe("planeKeyframesCss", () => {
  it("칸마다 자세를 적은 @keyframes 를 만든다", () => {
    const css = planeKeyframesCss("fly", [{ at: 0, x: 1, y: 2, rotate: 3, scale: 1, opacity: 1 }]);
    expect(css).toBe("@keyframes fly{0%{transform:translate(1px,2px) rotate(3deg) scale(1);opacity:1;visibility:visible}}");
  });

  it("숨은 칸은 visibility 도 hidden (쉬는 동안 보이지 않는 비행기가 누르기를 가로채지 않게)", () => {
    const css = planeKeyframesCss("fly", [{ at: 100, x: 0, y: 0, rotate: 0, scale: 0.2, opacity: 0 }]);
    expect(css).toContain("opacity:0;visibility:hidden");
  });
});

describe("findPlaneSpot", () => {
  it("오름 목록에서 도두봉을 찾고, 없으면 null", () => {
    const dodu = { id: 7, name: "도두봉" };
    expect(findPlaneSpot([{ id: 1, name: "사라봉" }, dodu])).toBe(dodu);
    expect(findPlaneSpot([{ id: 1, name: "사라봉" }])).toBeNull();
  });
});

describe("airportFlight", () => {
  it("남쪽(아래)으로 날아 공항에서 끝난다", () => {
    const f = airportFlight();
    const airport = project(JEJU_AIRPORT.lat, JEJU_AIRPORT.lng);
    expect(f[f.length - 2]).toMatchObject({ x: airport.x, y: airport.y, opacity: 0 });
    // 코가 오른쪽(0°)인 그림을 아래쪽(90° 근처)으로 돌림
    expect(f[f.length - 2].rotate).toBeGreaterThan(45);
    expect(f[f.length - 2].rotate).toBeLessThan(90);
  });

  it("1분 반복 가운데 앞 6.4초(약 10.7%)만 날고 나머지는 쉰다", () => {
    const f = airportFlight();
    expect(PLANE_CYCLE_SECONDS).toBe(60);
    expect(f[f.length - 2].at).toBeCloseTo((PLANE_FLIGHT_SECONDS / 60) * 100, 0);
    expect(f[f.length - 1]).toMatchObject({ at: 100, opacity: 0 });
  });
});
