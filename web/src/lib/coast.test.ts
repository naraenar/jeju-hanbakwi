import { describe, expect, it } from "vitest";
import {
  filterSpots, formatRemaining, formatTrip, moodOf, moveStep, nextStep, reachableBefore, sunLabel,
  type CoastSpot,
} from "./coast";

describe("moodOf", () => {
  it("해 시간대면 그 해의 분위기, 아니면 밤 또는 낮", () => {
    expect(moodOf(null, false)).toBe("day");
    expect(moodOf(null, true)).toBe("night");
    const next = { type: "sunrise" as const, time: "07:21" };
    expect(moodOf({ type: "sunset", time: "18:12", remainingMinutes: 64, next }, false)).toBe("sunset");
    expect(moodOf({ type: "sunrise", time: "07:21", remainingMinutes: 30, next }, false)).toBe("sunrise");
  });

  it("해 이름", () => {
    expect(sunLabel("sunrise")).toBe("일출");
    expect(sunLabel("sunset")).toBe("일몰");
  });
});

function spot(id: string, minutes: number, kind: CoastSpot["kind"] = "해변"): CoastSpot {
  return {
    id, name: id, kind, summary: "", imageUrl: null, minutes, km: minutes * 0.6,
    sunriseSpot: false, sunsetSpot: false, hasStreetView: false,
  };
}

describe("moveStep", () => {
  it("한 칸씩 움직이고 양 끝에서는 멈춘다", () => {
    expect(moveStep(10, 1)).toBe(20);
    expect(moveStep(10, -1)).toBe(5);
    expect(moveStep(5, -1)).toBe(5);
    expect(moveStep(30, 1)).toBe(30);
  });
});

describe("nextStep", () => {
  it("가장 먼 단계 다음은 없다", () => {
    expect(nextStep(10)).toBe(20);
    expect(nextStep(30)).toBeNull();
  });
});

describe("filterSpots", () => {
  const spots = [spot("c", 12), spot("a", 3, "포구"), spot("b", 8)];

  it("이동 시간 안의 명소만 가까운 순으로", () => {
    expect(filterSpots(spots, 10, "전체").map((s) => s.id)).toEqual(["a", "b"]);
  });

  it("종류로 거른다", () => {
    expect(filterSpots(spots, 30, "포구").map((s) => s.id)).toEqual(["a"]);
  });

  it("최대 10곳까지만", () => {
    const many = Array.from({ length: 15 }, (_, i) => spot(`s${i}`, i));
    expect(filterSpots(many, 30, "전체")).toHaveLength(10);
  });
});

describe("글자 만들기", () => {
  it("이동 시간과 거리", () => {
    expect(formatTrip(7, 4.2)).toBe("차로 약 7분 · 4.2km");
  });

  it("남은 시간", () => {
    expect(formatRemaining(64)).toBe("1시간 4분 남음");
    expect(formatRemaining(40)).toBe("40분 남음");
    expect(formatRemaining(120)).toBe("2시간 남음");
    expect(formatRemaining(0)).toBe("지금");
  });
});

describe("reachableBefore", () => {
  it("남은 시간보다 빨리 닿는 곳만, 최대 3곳", () => {
    const spots = [spot("far", 70), spot("x", 20), spot("y", 10), spot("z", 30), spot("w", 40)];
    expect(reachableBefore(spots, 64).map((s) => s.id)).toEqual(["y", "x", "z"]);
  });
});
