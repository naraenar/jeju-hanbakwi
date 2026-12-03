import { describe, expect, it } from "vitest";
import { project } from "./jeju-map";
import { fitView, FOCUS_SCALE, FULL_VIEW, isInView } from "./map-view";
import { groupByRegion, regionGroupName, spreadLabels } from "./region-group";

describe("regionGroupName", () => {
  it("읍·면은 그 이름, 동은 시 이름", () => {
    expect(regionGroupName("제주시 애월읍")).toBe("애월읍");
    expect(regionGroupName("서귀포시 표선면")).toBe("표선면");
    expect(regionGroupName("제주시 우도면")).toBe("우도면");
    expect(regionGroupName("제주시 이도2동")).toBe("제주시");
    expect(regionGroupName("서귀포시 호근동")).toBe("서귀포시");
    expect(regionGroupName("제주시")).toBe("제주시");
  });
});

describe("groupByRegion", () => {
  type O = { name: string; region: string; x: number; y: number };
  const list: O[] = [
    { name: "새별오름", region: "제주시 애월읍", x: 100, y: 100 },
    { name: "노꼬메", region: "제주시 애월읍", x: 120, y: 140 },
    { name: "사라봉", region: "제주시 건입동", x: 500, y: 80 },
    { name: "도두봉", region: "제주시 도두동", x: 460, y: 70 },
    { name: "고근산", region: "서귀포시 서호동", x: 450, y: 500 },
  ];
  const groups = groupByRegion(list, (o) => o.region, (o) => o);

  it("읍·면 하나, 동 지역은 시 하나로 묶고 가나다순", () => {
    expect(groups.map((g) => [g.name, g.items.length])).toEqual([["서귀포시", 1], ["애월읍", 2], ["제주시", 2]]);
  });

  it("이름표 자리는 묶인 오름들의 가운데", () => {
    const aewol = groups.find((g) => g.name === "애월읍")!;
    expect([aewol.x, aewol.y]).toEqual([110, 120]);
  });

  it("모든 오름이 한 묶음에만 들어간다", () => {
    expect(groups.reduce((n, g) => n + g.items.length, 0)).toBe(list.length);
  });
});

describe("fitView", () => {
  it("묶음의 오름이 모두 창 안에 들어오고, 섬 전체보다 크게", () => {
    const points = [project(33.3663, 126.357), project(33.3958, 126.4044), project(33.45, 126.33)];
    const view = fitView(points);
    expect(view.scale).toBeGreaterThan(1);
    for (const p of points) expect(isInView(view, p)).toBe(true);
  });

  it("오름이 하나면 그 오름을 가운데로 FOCUS_SCALE 배", () => {
    const p = project(33.497996, 126.962345); // 우도 망동산
    const view = fitView([p]);
    expect(view.scale).toBe(FOCUS_SCALE);
    expect(isInView(view, p)).toBe(true);
  });

  it("점이 없으면 섬 전체", () => {
    expect(fitView([])).toEqual(FULL_VIEW);
  });
});

describe("spreadLabels", () => {
  const overlap = (a: { x: number; y: number; w: number; h: number }, b: typeof a) =>
    Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;

  it("겹치던 이름표가 더는 겹치지 않는다", () => {
    const labels = [
      { x: 100, y: 50, w: 60, h: 20 },
      { x: 110, y: 55, w: 60, h: 20 },
      { x: 120, y: 48, w: 60, h: 20 },
    ];
    const out = spreadLabels(labels, { w: 400, h: 300 });
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) expect(overlap(out[i], out[j])).toBe(false);
  });

  it("안 겹치는 이름표는 그대로", () => {
    const labels = [{ x: 50, y: 50, w: 40, h: 20 }, { x: 200, y: 200, w: 40, h: 20 }];
    expect(spreadLabels(labels, { w: 400, h: 300 })).toEqual(labels);
  });

  it("고정된 요소(버튼 등)와 겹친 이름표는 그 밖으로 비켜난다", () => {
    const button = { x: 380, y: 280, w: 44, h: 80 };
    const [l] = spreadLabels([{ x: 370, y: 280, w: 60, h: 20 }], { w: 400, h: 300 }, [button]);
    expect(overlap(l, button)).toBe(false);
  });

  it("내 위치(toCenter)와 겹친 이름표는 지도 가운데 쪽으로 비켜난다", () => {
    // 지도 왼쪽 위의 인형: 이름표가 인형보다 살짝 왼쪽에 있어도 바깥(왼쪽)이 아니라 가운데(아래 · 오른쪽)로
    const me = { x: 100, y: 80, w: 40, h: 50, toCenter: true };
    const [l] = spreadLabels([{ x: 95, y: 80, w: 60, h: 20 }], { w: 400, h: 300 }, [me]);
    expect(overlap(l, me)).toBe(false);
    expect(Math.hypot(l.x - 200, l.y - 150)).toBeLessThan(Math.hypot(95 - 200, 80 - 150));
  });

  it("상자 밖으로 나가지 않는다", () => {
    const out = spreadLabels([{ x: 5, y: 5, w: 40, h: 20 }, { x: 8, y: 6, w: 40, h: 20 }], { w: 100, h: 60 });
    for (const l of out) {
      expect(l.x - l.w / 2).toBeGreaterThanOrEqual(0);
      expect(l.y - l.h / 2).toBeGreaterThanOrEqual(0);
    }
  });
});
