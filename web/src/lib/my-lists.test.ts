import { describe, expect, it } from "vitest";
import { afterReviewRemove, afterReviewSave, afterSummitCancel, withOreumNames } from "./my-lists";

const oreums = [
  { id: 86, name: "새별오름", region: "제주시 애월읍" },
  { id: 30, name: "다랑쉬오름", region: "제주시 구좌읍" },
];

describe("withOreumNames", () => {
  it("오름 번호로 이름 · 지역을 붙이고 순서는 그대로", () => {
    const list = withOreumNames(
      [
        { oreumId: 30, createdAt: "b" },
        { oreumId: 86, createdAt: "a" },
      ],
      oreums,
      "모름",
    );
    expect(list.map((s) => s.oreumName)).toEqual(["다랑쉬오름", "새별오름"]);
    expect(list[0]).toMatchObject({ oreumId: 30, createdAt: "b", region: "제주시 구좌읍" });
  });

  it("목록에 없는 오름은 대신할 이름 · 빈 지역", () => {
    expect(withOreumNames([{ oreumId: 999 }], oreums, "모름")[0]).toEqual({ oreumId: 999, oreumName: "모름", region: "" });
  });

  it("빈 목록은 빈 목록", () => {
    expect(withOreumNames([], oreums, "모름")).toEqual([]);
  });
});

const named = { oreumName: "새별오름", region: "제주시 애월읍" };
const data = {
  summits: [
    { oreumId: 86, createdAt: "a", ...named },
    { oreumId: 30, createdAt: "b", oreumName: "다랑쉬오름", region: "" },
  ],
  reviews: [{ oreumId: 86, body: "옛 글", ...named }],
};

describe("목록 고치기", () => {
  it("완등 취소: 그 오름의 완등과 리뷰를 함께 뺌", () => {
    const after = afterSummitCancel(data, 86);
    expect(after.summits.map((s) => s.oreumId)).toEqual([30]);
    expect(after.reviews).toEqual([]);
  });

  it("리뷰 고침: 같은 오름 리뷰를 새 글로, 오름 이름은 그대로", () => {
    const after = afterReviewSave(data, { oreumId: 86, body: "새 글" });
    expect(after.reviews).toEqual([{ oreumId: 86, body: "새 글", ...named }]);
    expect(after.summits).toBe(data.summits);
  });

  it("리뷰 지움: 리뷰만 빼고 완등은 그대로", () => {
    const after = afterReviewRemove(data, 86);
    expect(after.reviews).toEqual([]);
    expect(after.summits).toHaveLength(2);
  });
});
