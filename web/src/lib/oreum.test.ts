import { describe, expect, it } from "vitest";
import {
  allowedDifficulties, idealDifficulty, normalize, recommendOreums, searchOreums,
  type Answers, type Oreum,
} from "./oreum";

function oreum(id: string, over: Partial<Oreum> = {}): Oreum {
  return {
    id, name: `${id}오름`, region: "제주시 애월읍", area: "서", lat: 33.4, lng: 126.5,
    elevation: 300, relativeHeight: 100, minutes: 40, difficulty: "easy", summary: "", description: "",
    imageUrl: null, parking: true, toilet: true, restricted: false, ...over,
  };
}

describe("normalize", () => {
  it("띄어쓰기와 '오름'을 뺀다", () => {
    expect(normalize("새별 오름")).toBe("새별");
    expect(normalize(" 다랑쉬오름 ")).toBe("다랑쉬");
  });
});

describe("searchOreums", () => {
  const list = [
    oreum("새별"),
    oreum("다랑쉬", { region: "제주시 구좌읍" }),
    oreum("성산일출봉", { name: "성산일출봉", region: "서귀포시 성산읍" }),
    oreum("영주산", { name: "영주산", region: "서귀포시 성산읍" }),
  ];

  it("이름 일부로 찾는다 ('오름' 붙여도 같다)", () => {
    expect(searchOreums(list, "다랑").map((o) => o.id)).toEqual(["다랑쉬"]);
    expect(searchOreums(list, "새별오름").map((o) => o.id)).toEqual(["새별"]);
  });

  it("지역으로 찾고, 이름이 맞는 오름이 먼저 온다", () => {
    expect(searchOreums(list, "성산").map((o) => o.id)).toEqual(["성산일출봉", "영주산"]);
    expect(searchOreums(list, "애월").map((o) => o.id)).toEqual(["새별"]);
  });

  it("빈 검색어나 '오름'만 쓰면 빈 목록", () => {
    expect(searchOreums(list, "  ")).toEqual([]);
    expect(searchOreums(list, "오름")).toEqual([]);
  });

  it("맞는 게 없으면 빈 목록", () => {
    expect(searchOreums(list, "한라")).toEqual([]);
  });
});

describe("힘 점수 → 난이도", () => {
  it("0~1점 쉬움만, 2~3점 보통까지, 4점 어려움까지", () => {
    expect(allowedDifficulties(1)).toEqual(["easy"]);
    expect(allowedDifficulties(3)).toEqual(["easy", "normal"]);
    expect(allowedDifficulties(4)).toEqual(["easy", "normal", "hard"]);
    expect(idealDifficulty(0)).toBe("easy");
    expect(idealDifficulty(2)).toBe("normal");
    expect(idealDifficulty(4)).toBe("hard");
  });
});

describe("recommendOreums", () => {
  const list = [
    oreum("쉬움짧음", { difficulty: "easy", minutes: 20 }),
    oreum("쉬움김", { difficulty: "easy", minutes: 50 }),
    oreum("보통", { difficulty: "normal", minutes: 40 }),
    oreum("어려움", { difficulty: "hard", minutes: 90, area: "동", region: "제주시 구좌읍" }),
    oreum("휴식년", { difficulty: "easy", minutes: 10, restricted: true }),
  ];
  const base: Answers = { condition: 1, fitness: 1, walk: "long", area: "any" };

  it("피곤하고 체력이 약하면 쉬운 오름만, 짧은 순", () => {
    const r = recommendOreums(list, { ...base, condition: 0, fitness: 1 });
    expect(r.map((x) => x.oreum.id)).toEqual(["쉬움짧음", "쉬움김"]);
  });

  it("보통 힘이면 보통 난이도가 먼저", () => {
    const r = recommendOreums(list, base);
    expect(r[0].oreum.id).toBe("보통");
    expect(r.map((x) => x.oreum.id)).not.toContain("어려움");
  });

  it("힘이 넘치면 어려운 오름도 추천", () => {
    expect(recommendOreums(list, { ...base, condition: 2, fitness: 2 })[0].oreum.id).toBe("어려움");
  });

  it("휴식년은 항상 빠진다", () => {
    const r = recommendOreums(list, { ...base, condition: 0, fitness: 0 });
    expect(r.map((x) => x.oreum.id)).not.toContain("휴식년");
  });

  it("걸을 수 있는 시간과 지역으로 거른다", () => {
    expect(recommendOreums(list, { ...base, walk: 30 }).map((x) => x.oreum.id)).toEqual(["쉬움짧음"]);
    expect(recommendOreums(list, { ...base, condition: 2, fitness: 2, area: "동" }).map((x) => x.oreum.id)).toEqual(["어려움"]);
    expect(recommendOreums(list, { ...base, area: "서귀포시" })).toEqual([]);
  });

  it("최대 3곳, 추천 이유가 붙는다", () => {
    const r = recommendOreums(list, { ...base, condition: 2, fitness: 2 });
    expect(r).toHaveLength(3);
    expect(r[0].reason).toContain("왕복 약 90분");
  });
});
