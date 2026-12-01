import { describe, expect, it } from "vitest";
import {
  allowedDifficulties, facilityText, formatArea, hasLocation, idealDifficulty, locationNote, DEFAULT_MAP_FILTERS, MAP_FILTER_LABEL, MAP_FILTERS, mapFilterPrefix, matchesMapFilter, normalize, toggleMapFilter, recommendOreums, searchOreums,
  type Answers, type Oreum,
} from "./oreum";

// 테스트에서는 알아보기 쉽게 이름을 key 로 쓰고, id 는 차례로 붙입니다.
let nextId = 1;
function oreum(key: string, over: Partial<Oreum> = {}): Oreum & { key: string } {
  return {
    key, id: nextId++, name: `${key}오름`, city: "제주시", region: "제주시 애월읍", area: "서",
    address: "제주특별자치도 제주시 애월읍", lat: 33.4, lng: 126.5, locationSource: "public",
    elevation: 300, relativeHeight: 100, areaM2: 300000, shape: "원형", difficulty: "easy", trailKm: 1, minutes: 40,
    summary: "", description: "", imageUrl: null, imageCredit: null, imageSourceUrl: null,
    parking: true, toilet: true, restricted: false, ...over,
  };
}
const keys = (list: Oreum[]) => list.map((o) => (o as Oreum & { key: string }).key);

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
    expect(keys(searchOreums(list, "다랑"))).toEqual(["다랑쉬"]);
    expect(keys(searchOreums(list, "새별오름"))).toEqual(["새별"]);
  });

  it("지역으로 찾고, 이름이 맞는 오름이 먼저 온다", () => {
    expect(keys(searchOreums(list, "성산"))).toEqual(["성산일출봉", "영주산"]);
    expect(keys(searchOreums(list, "애월"))).toEqual(["새별"]);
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
    expect(keys(r.map((x) => x.oreum))).toEqual(["쉬움짧음", "쉬움김"]);
  });

  it("보통 힘이면 보통 난이도가 먼저", () => {
    const r = recommendOreums(list, base);
    expect(keys([r[0].oreum])[0]).toBe("보통");
    expect(keys(r.map((x) => x.oreum))).not.toContain("어려움");
  });

  it("힘이 넘치면 어려운 오름도 추천", () => {
    expect(keys([recommendOreums(list, { ...base, condition: 2, fitness: 2 })[0].oreum])[0]).toBe("어려움");
  });

  it("휴식년은 항상 빠진다", () => {
    const r = recommendOreums(list, { ...base, condition: 0, fitness: 0 });
    expect(keys(r.map((x) => x.oreum))).not.toContain("휴식년");
  });

  it("걸을 수 있는 시간과 지역으로 거른다", () => {
    expect(keys(recommendOreums(list, { ...base, walk: 30 }).map((x) => x.oreum))).toEqual(["쉬움짧음"]);
    expect(keys(recommendOreums(list, { ...base, condition: 2, fitness: 2, area: "동" }).map((x) => x.oreum))).toEqual(["어려움"]);
    expect(recommendOreums(list, { ...base, area: "서귀포시" })).toEqual([]);
  });

  it("최대 3곳, 추천 이유가 붙는다", () => {
    const r = recommendOreums(list, { ...base, condition: 2, fitness: 2 });
    expect(r).toHaveLength(3);
    expect(r[0].reason).toContain("왕복 약 90분");
  });
});

describe("보여 주기 도움 함수", () => {
  it("넓이는 1만㎡ 이상이면 만㎡ 단위", () => {
    expect(formatArea(800463)).toBe("80.0만㎡");
    expect(formatArea(8000)).toBe("8,000㎡");
  });

  it("편의 시설은 모르면 '정보 없음'", () => {
    expect(facilityText(true)).toBe("있음");
    expect(facilityText(false)).toBe("없음");
    expect(facilityText(null)).toBe("정보 없음");
  });

  it("위경도가 없으면 지도에 그릴 수 없다", () => {
    expect(hasLocation(oreum("있음"))).toBe(true);
    expect(hasLocation(oreum("없음", { lat: null, lng: null }))).toBe(false);
  });
});

describe("locationNote", () => {
  it("OpenStreetMap 위치에는 출처를, 직접 넣은 위치에는 대략이라고 적는다", () => {
    expect(locationNote("osm")).toBe("지도 위치 © OpenStreetMap contributors");
    expect(locationNote("manual")).toBe("지도 위치는 대략의 위치예요");
  });
  it("공공데이터 위치나 위치 없음에는 따로 적지 않는다", () => {
    expect(locationNote("public")).toBeNull();
    expect(locationNote(null)).toBeNull();
  });
});

describe("지도 필터 (여러 개 고르기)", () => {
  const easy = { difficulty: "easy" as const, restricted: false };
  const hard = { difficulty: "hard" as const, restricted: false };
  const restEasy = { difficulty: "easy" as const, restricted: true };

  it("처음에는 세 난이도가 켜져 있고 휴식년은 꺼져 있다", () => {
    expect(matchesMapFilter(easy, DEFAULT_MAP_FILTERS)).toBe(true);
    expect(matchesMapFilter(hard, DEFAULT_MAP_FILTERS)).toBe(true);
    expect(matchesMapFilter(restEasy, DEFAULT_MAP_FILTERS)).toBe(false);
  });
  it("켠 난이도만, 휴식년 오름은 '휴식년'이 켜졌을 때만", () => {
    const on = new Set(["easy", "restricted"] as const);
    expect(matchesMapFilter(easy, on)).toBe(true);
    expect(matchesMapFilter(hard, on)).toBe(false);
    expect(matchesMapFilter(restEasy, on)).toBe(true);
    expect(matchesMapFilter(restEasy, new Set(["easy"] as const))).toBe(false);
  });
  it("눌러서 켜고 끄기 (원래 묶음은 그대로)", () => {
    const off = toggleMapFilter(DEFAULT_MAP_FILTERS, "normal");
    expect([...off].sort()).toEqual(["easy", "hard"]);
    expect(DEFAULT_MAP_FILTERS.has("normal")).toBe(true);
    expect([...toggleMapFilter(off, "normal")].sort()).toEqual(["easy", "hard", "normal"]);
  });
  it("오름 수 앞말과 버튼 이름", () => {
    expect(mapFilterPrefix(DEFAULT_MAP_FILTERS)).toBe("");
    expect(mapFilterPrefix(new Set())).toBe("");
    expect(mapFilterPrefix(new Set(["easy", "normal"] as const))).toBe("쉬움·보통 ");
    expect(mapFilterPrefix(new Set(["hard", "restricted", "easy", "normal"] as const))).toBe("쉬움·보통·어려움·휴식년 ");
    expect(MAP_FILTERS.map((f) => MAP_FILTER_LABEL[f])).toEqual(["쉬움", "보통", "어려움", "휴식년"]);
  });
});
