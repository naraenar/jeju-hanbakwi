import { describe, expect, it } from "vitest";
import { withOreumNames } from "./my-lists";

const oreums = [
  { id: 86, name: "새별오름", region: "제주시 애월읍" },
  { id: 30, name: "다랑쉬오름", region: "제주시 구좌읍" },
];

describe("withOreumNames", () => {
  it("오름 번호로 이름 · 지역을 붙이고 순서는 그대로", () => {
    const list = withOreumNames(
      [{ oreumId: 30, createdAt: "b" }, { oreumId: 86, createdAt: "a" }],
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
