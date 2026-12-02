import { describe, expect, it } from "vitest";
import { formatClock, formatRemaining, seoulClock, spotPlanAt, spotTimingAt } from "./sun";

describe("formatClock", () => {
  it("오전 · 오후로 바꾸고 앞의 0은 뺀다", () => {
    expect(formatClock("07:21")).toBe("오전 7:21");
    expect(formatClock("17:24")).toBe("오후 5:24");
    expect(formatClock("12:05")).toBe("오후 12:05");
    expect(formatClock("00:40")).toBe("오전 12:40");
  });
});

describe("formatRemaining", () => {
  it("한 시간 안쪽은 분만, 넘으면 시간과 분", () => {
    expect(formatRemaining(48)).toBe("48분");
    expect(formatRemaining(60)).toBe("1시간");
    expect(formatRemaining(72)).toBe("1시간 12분");
    expect(formatRemaining(-3)).toBe("0분");
  });
});

describe("spotTimingAt (일출 · 일몰 명소 고르기)", () => {
  const rise = "07:21";
  const set = "17:24";
  it("해 뜨기 전 새벽에는 오늘 일출 명소", () => {
    expect(spotTimingAt("05:30", rise, set)).toEqual({ kind: "sunrise", day: "오늘" });
  });
  it("해가 뜬 뒤 ~ 해 지기 전에는 오늘 일몰 명소 (해 뜨는 그 분부터)", () => {
    expect(spotTimingAt("07:21", rise, set)).toEqual({ kind: "sunset", day: "오늘" });
    expect(spotTimingAt("13:00", rise, set)).toEqual({ kind: "sunset", day: "오늘" });
  });
  it("해가 진 뒤 밤에는 내일 일출 명소 (해 지는 그 분부터)", () => {
    expect(spotTimingAt("17:24", rise, set)).toEqual({ kind: "sunrise", day: "내일" });
    expect(spotTimingAt("23:50", rise, set)).toEqual({ kind: "sunrise", day: "내일" });
  });
});

describe("spotPlanAt (하늘 모습 · 남은 시간)", () => {
  const rise = "07:21";
  const set = "17:24";
  it("낮에는 일몰 명소, 노을 하늘, 해넘이까지 남은 분", () => {
    expect(spotPlanAt("15:12", rise, set)).toEqual({ kind: "sunset", day: "오늘", sky: "sunset", minutesLeft: 132 });
  });
  it("해 진 뒤 밤에는 내일 일출, 밤하늘 (자정을 넘겨 센다)", () => {
    expect(spotPlanAt("22:40", rise, set)).toEqual({ kind: "sunrise", day: "내일", sky: "night", minutesLeft: 521 });
    expect(spotPlanAt("02:00", rise, set)).toEqual({ kind: "sunrise", day: "오늘", sky: "night", minutesLeft: 321 });
  });
  it("해 뜨기 1시간 전부터는 새벽 하늘 (딱 60분 전부터)", () => {
    expect(spotPlanAt("06:20", rise, set).sky).toBe("night");
    expect(spotPlanAt("06:21", rise, set)).toEqual({ kind: "sunrise", day: "오늘", sky: "dawn", minutesLeft: 60 });
    expect(spotPlanAt("07:20", rise, set)).toMatchObject({ sky: "dawn", minutesLeft: 1 });
  });
  it("해가 뜨는 그 분부터는 일몰 명소", () => {
    expect(spotPlanAt("07:21", rise, set)).toMatchObject({ kind: "sunset", sky: "sunset" });
  });
});

describe("seoulClock", () => {
  it("UTC 시각을 한국 시간(+9시간) HH:MM 으로", () => {
    expect(seoulClock(new Date("2026-12-01T22:05:00Z"))).toBe("07:05");
    expect(seoulClock(new Date("2026-12-01T08:30:00Z"))).toBe("17:30");
  });
});
