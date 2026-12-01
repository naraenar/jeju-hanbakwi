import { describe, expect, it } from "vitest";
import { clusterPoints } from "./cluster";
import { project } from "./jeju-map";

type P = { id: string; x: number; y: number };
const at = (p: P) => ({ x: p.x, y: p.y });

describe("clusterPoints", () => {
  it("가까운 점은 묶고 먼 점은 따로 둔다", () => {
    const points: P[] = [
      { id: "a", x: 0, y: 0 },
      { id: "b", x: 10, y: 10 },
      { id: "c", x: 200, y: 0 },
    ];
    const clusters = clusterPoints(points, at, 40);
    expect(clusters.map((c) => c.items.map((p) => p.id))).toEqual([["a", "b"], ["c"]]);
  });

  it("묶음의 자리는 가운데(평균)", () => {
    const [c] = clusterPoints([{ id: "a", x: 0, y: 0 }, { id: "b", x: 20, y: 10 }], at, 40);
    expect(c.x).toBe(10);
    expect(c.y).toBe(5);
  });

  it("떨어진 점끼리는 하나씩", () => {
    const points: P[] = [{ id: "a", x: 0, y: 0 }, { id: "b", x: 100, y: 0 }];
    expect(clusterPoints(points, at, 40)).toHaveLength(2);
  });

  it("공공데이터에서 붙어 있는 다랑쉬·아끈다랑쉬는 한 묶음, 먼 송악산은 따로", () => {
    const oreums = [
      { id: 86, lat: 33.475208, lng: 126.819862 }, // 다랑쉬
      { id: 254, lat: 33.47413717, lng: 126.8306516 }, // 아끈다랑쉬
      { id: 243, lat: 33.200703, lng: 126.289551 }, // 송악산
    ];
    const clusters = clusterPoints(oreums, (o) => project(o.lat, o.lng));
    expect(clusters.map((c) => c.items.map((o) => o.id))).toEqual([[86, 254], [243]]);
    // 모든 오름이 어느 한 묶음에는 들어간다
    expect(clusters.reduce((n, c) => n + c.items.length, 0)).toBe(oreums.length);
  });
});
