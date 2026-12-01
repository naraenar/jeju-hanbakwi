import { describe, expect, it } from "vitest";
import { formatClock, formatRemaining } from "./sun";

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
