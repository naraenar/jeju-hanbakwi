import { describe, expect, it } from "vitest";
import { clusterPoints } from "./cluster";
import { project } from "./jeju-map";
import {
  centerOn, clampView, clusterDistance, fractionToMap, FULL_VIEW, isInView, MAX_SCALE, panBy, toViewBox, toViewPercent,
  zoomAt, zoomCenter,
} from "./map-view";

describe("clampView", () => {
  it("배율은 1~12, 창은 지도 안에", () => {
    expect(clampView({ x: -50, y: -50, scale: 0.5 })).toEqual(FULL_VIEW);
    const far = clampView({ x: 9999, y: 9999, scale: 20 });
    expect(far.scale).toBe(MAX_SCALE);
    expect(far.x).toBeCloseTo(1000 - 1000 / MAX_SCALE);
    expect(far.y).toBeCloseTo(620 - 620 / MAX_SCALE);
  });
});

describe("zoomAt", () => {
  it("가리킨 점이 화면에서 제자리에 있다", () => {
    const focus = { x: 600, y: 300 };
    const before = toViewPercent(FULL_VIEW, focus);
    const zoomed = zoomAt(FULL_VIEW, 2, focus);
    expect(zoomed.scale).toBe(2);
    const after = toViewPercent(zoomed, focus);
    expect(after.left).toBeCloseTo(before.left);
    expect(after.top).toBeCloseTo(before.top);
  });

  it("다 줄이면 섬 전체로 돌아간다", () => {
    const zoomed = zoomAt(FULL_VIEW, 4, { x: 800, y: 100 });
    expect(zoomAt(zoomed, 1 / 100, { x: 0, y: 0 })).toEqual(FULL_VIEW);
  });

  it("가운데 확대는 창 가운데가 그대로", () => {
    expect(zoomCenter(FULL_VIEW, 2)).toEqual({ scale: 2, x: 250, y: 155 });
  });
});

describe("panBy · centerOn", () => {
  it("섬 전체일 때는 움직이지 않는다", () => {
    expect(panBy(FULL_VIEW, 100, 100)).toEqual(FULL_VIEW);
  });

  it("확대하면 지도 끝까지만 움직인다", () => {
    const zoomed = { x: 250, y: 155, scale: 2 };
    expect(panBy(zoomed, 100, -20)).toEqual({ scale: 2, x: 350, y: 135 });
    expect(panBy(zoomed, 5000, 5000)).toEqual({ scale: 2, x: 500, y: 310 });
  });

  it("고른 오름을 가운데로", () => {
    const v = centerOn({ x: 0, y: 0, scale: 4 }, { x: 500, y: 300 });
    expect(toViewPercent(v, { x: 500, y: 300 })).toEqual({ left: 50, top: 50 });
  });
});

describe("창과 좌표", () => {
  it("화면 비율 → 지도 좌표", () => {
    expect(fractionToMap({ x: 100, y: 50, scale: 2 }, 0.5, 0.5)).toEqual({ x: 350, y: 205 });
  });

  it("창 밖의 점은 보이지 않는 것으로", () => {
    const v = { x: 500, y: 310, scale: 2 };
    expect(isInView(v, { x: 600, y: 400 })).toBe(true);
    expect(isInView(v, { x: 400, y: 400 })).toBe(false);
  });

  it("viewBox 글자", () => {
    expect(toViewBox({ x: 250, y: 155, scale: 2 })).toBe("250 155 500 310");
  });
});

describe("clusterDistance", () => {
  it("확대할수록 묶음 거리가 짧아진다", () => {
    expect(clusterDistance(FULL_VIEW, 1000)).toBe(36);
    expect(clusterDistance({ x: 0, y: 0, scale: 4 }, 1000)).toBe(9);
    expect(clusterDistance(FULL_VIEW, 0)).toBe(0);
  });

  it("다랑쉬·아끈다랑쉬(약 1km)는 섬 전체에서는 묶이고, 다 키우면 휴대폰 폭(360px)에서도 따로", () => {
    const points = [project(33.475208, 126.819862), project(33.47413717, 126.8306516)];
    expect(clusterPoints(points, (p) => p, clusterDistance(FULL_VIEW, 360))).toHaveLength(1);
    expect(clusterPoints(points, (p) => p, clusterDistance({ x: 0, y: 0, scale: MAX_SCALE }, 360))).toHaveLength(2);
  });
});
