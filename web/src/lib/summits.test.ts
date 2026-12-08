import { describe, expect, it } from "vitest";
import { confirmedSummit, saveErrorOf, summitDateText, withSummit, withoutSummit, type Summit } from "./summits";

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

describe("confirmedSummit (리뷰를 다시 부를 때 쓰는 서버 기준 완등)", () => {
  it("보내는 중이 아니면 보이는 그대로", () => {
    expect(confirmedSummit(new Set([86]), new Set(), 86)).toBe(true);
    expect(confirmedSummit(new Set(), new Set(), 86)).toBe(false);
  });

  it("취소를 보내는 중이면(화면은 벌써 꺼짐) 아직 완등으로 본다", () => {
    expect(confirmedSummit(new Set(), new Set([86]), 86)).toBe(true);
  });

  it("완등을 보내는 중이면(화면은 벌써 켜짐) 아직 완등 전으로 본다", () => {
    expect(confirmedSummit(new Map([[86, A]]), new Set([86]), 86)).toBe(false);
  });

  it("다른 오름을 보내는 중인 것은 상관없다", () => {
    expect(confirmedSummit(new Set([86]), new Set([214]), 86)).toBe(true);
  });
});

describe("saveErrorOf (완등 저장 실패 문구는 그 오름에만)", () => {
  it("실패한 오름이면 문구, 다른 오름이면 null", () => {
    const error = { oreumId: 86, message: "저장하지 못했어요." };
    expect(saveErrorOf(error, 86)).toBe("저장하지 못했어요.");
    expect(saveErrorOf(error, 214)).toBeNull();
    expect(saveErrorOf(null, 86)).toBeNull();
  });
});
