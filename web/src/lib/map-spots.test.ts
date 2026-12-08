import { describe, expect, it } from "vitest";
import { needsOpen, planeSpot, spotButtonLabel, spotsBeside, spotTextError, type MapSpot } from "./map-spots";

const make = (id: number, art: MapSpot["art"], oreumId: number): MapSpot => ({ id, art, oreumId, tag: "t", title: "t", body: "b", tip: "p" });

describe("spotsBeside", () => {
  const located = [{ id: 224 }, { id: 122 }];
  it("위치가 있는 오름 곁의 장식만, 비행기는 빼고, 받은 순서대로", () => {
    const spots = [make(1, "grass", 224), make(2, "plane", 105), make(3, "horse", 122), make(4, "camellia", 999)];
    expect(spotsBeside(spots, located, (l) => l.id).map((s) => s.spot.id)).toEqual([1, 3]);
  });
  it("같은 그림을 여러 오름에 둘 수 있음", () => {
    expect(spotsBeside([make(1, "grass", 224), make(2, "grass", 122)], located, (l) => l.id)).toHaveLength(2);
  });
});

describe("planeSpot", () => {
  it("비행기 추천을 찾고, 없으면 null", () => {
    expect(planeSpot([make(1, "grass", 224), make(2, "plane", 105)])?.id).toBe(2);
    expect(planeSpot([make(1, "grass", 224)])).toBeNull();
  });
});

describe("spotButtonLabel", () => {
  it("그림 이름과 오름 이름", () => {
    expect(spotButtonLabel("grass", "용눈이오름")).toBe("억새 — 누르면 용눈이오름 추천");
    expect(spotButtonLabel("canola", "성산일출봉")).toBe("유채꽃 — 누르면 성산일출봉 추천");
    expect(spotButtonLabel("crater", "다랑쉬")).toBe("분화구 — 누르면 다랑쉬 추천");
  });
});

describe("spotTextError", () => {
  const ok = { tag: "억새", title: "가요", body: "좋아요", tip: "1시간" };
  it("맞으면 null", () => expect(spotTextError(ok)).toBeNull());
  it("비었거나 길면 이유", () => {
    expect(spotTextError({ ...ok, tag: "  " })).toContain("이름표");
    expect(spotTextError({ ...ok, body: "가".repeat(161) })).toContain("1~160자");
  });
});

describe("needsOpen (추천 카드의 지도에서 보기)", () => {
  it("그 오름 하나가 이미 열려 있으면 다시 부르지 않는다(부르면 닫힘)", () => {
    expect(needsOpen([214], 214)).toBe(false);
  });

  it("아무것도 안 열렸거나, 다른 오름 · 묶음이 열려 있으면 연다", () => {
    expect(needsOpen([], 214)).toBe(true);
    expect(needsOpen([86], 214)).toBe(true);
    expect(needsOpen([214, 86], 214)).toBe(true);
  });
});
