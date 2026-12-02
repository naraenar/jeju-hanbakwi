import { describe, expect, it } from "vitest";
import { canSeeSun, sunAdvice } from "./sun-weather";

describe("canSeeSun", () => {
  it("맑을 때만 해를 볼 수 있다 (흐림 · 비는 다른 오름 추천)", () => {
    expect(canSeeSun("clear")).toBe(true);
    expect(canSeeSun("cloudy")).toBe(false);
    expect(canSeeSun("rain")).toBe(false);
  });
});

describe("sunAdvice", () => {
  it("추우면 두꺼운 옷과 따뜻한 음료", () => {
    const a = sunAdvice("sunset", 2);
    expect(a.wear).toContain("패딩");
    expect(a.carry).toContain("따뜻한 음료");
    expect(a.icon).toBe("drink");
  });

  it("새벽 해돋이는 3℃ 더 춥게 보고 권한다", () => {
    expect(sunAdvice("sunset", 7).wear).toBe("두툼한 겉옷");
    expect(sunAdvice("sunrise", 7).wear).toContain("패딩");
    expect(sunAdvice("sunrise", 18).carry).toBe("따뜻한 음료");
    expect(sunAdvice("sunset", 18).carry).toBe("물 한 병");
  });

  it("더운 날은 손풍기와 시원한 물", () => {
    const a = sunAdvice("sunset", 29);
    expect(a.carry).toContain("손풍기");
    expect(a.icon).toBe("fan");
  });

  it("비가 오면 옷차림은 기온대로, 챙길 것은 우산 · 신발", () => {
    const a = sunAdvice("sunset", 8, "rain");
    expect(a.wear).toBe("두툼한 겉옷");
    expect(a.carry).toContain("우산");
    expect(a.icon).toBe("umbrella");
    expect(sunAdvice("sunset", 8, "cloudy").carry).toBe("따뜻한 음료");
  });

  it("경계 기온: 11℃ 는 두툼한 겉옷, 12℃ 는 가벼운 겉옷", () => {
    expect(sunAdvice("sunset", 11).wear).toBe("두툼한 겉옷");
    expect(sunAdvice("sunset", 12).wear).toBe("가벼운 겉옷");
  });
});
