import { describe, expect, it } from "vitest";
import { clusterPoints } from "./cluster";
import { project } from "./jeju-map";
import { SAMPLE_OREUMS } from "./sample-oreums";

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

  it("테스트 오름에서 붙어 있는 다랑쉬·용눈이는 한 묶음", () => {
    const clusters = clusterPoints(SAMPLE_OREUMS, (o) => project(o.lat, o.lng));
    const group = clusters.find((c) => c.items.some((o) => o.id === "darangshi"));
    expect(group?.items.map((o) => o.id).sort()).toEqual(["darangshi", "yongnuni"]);
    // 모든 오름이 어느 한 묶음에는 들어간다
    expect(clusters.reduce((n, c) => n + c.items.length, 0)).toBe(SAMPLE_OREUMS.length);
  });
});
