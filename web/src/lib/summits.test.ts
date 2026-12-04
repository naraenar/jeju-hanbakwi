import { describe, expect, it } from "vitest";
import { summitDateText, withSummit, withoutSummit, type Summit } from "./summits";

const A: Summit = { oreumId: 86, createdAt: "2026-12-01T03:00:00+00:00" };
const B: Summit = { oreumId: 214, createdAt: "2026-12-03T03:00:00+00:00" };

describe("withSummit · withoutSummit", () => {
  it("새 완등은 맨 앞에 넣는다", () => {
    expect(withSummit([A], B).map((s) => s.oreumId)).toEqual([214, 86]);
  });

  it("이미 있으면 처음 것을 그대로 둔다", () => {
    const again = { oreumId: 86, createdAt: "2026-12-09T00:00:00+00:00" };
    expect(withSummit([B, A], again)).toEqual([B, A]);
  });

  it("빼면 그 오름만 없어진다", () => {
    expect(withoutSummit([B, A], 86)).toEqual([B]);
    expect(withoutSummit([B], 999)).toEqual([B]);
  });
});

describe("summitDateText", () => {
  it("한국 시각으로 '몇 월 며칠'", () => {
    expect(summitDateText("2026-12-04T03:00:00+00:00")).toBe("12월 4일");
    // UTC 로는 3일 밤이지만 한국은 4일 아침
    expect(summitDateText("2026-12-03T20:00:00+00:00")).toBe("12월 4일");
  });

  it("읽지 못하면 빈 글자", () => {
    expect(summitDateText("어제")).toBe("");
  });

  it("withYear 면 연도까지 붙입니다", () => {
    expect(summitDateText("2026-12-04T03:00:00+00:00", true)).toBe("2026년 12월 4일");
    expect(summitDateText("2026-12-31T16:00:00+00:00", true)).toBe("2027년 1월 1일");
  });
});
