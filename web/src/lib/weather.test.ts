import { describe, expect, it } from "vitest";
import { CLOUD_LAYOUT, RAIN_DROP_COUNT, parseWeather, rainDrops, skyLayers } from "./weather";

describe("rainDrops", () => {
  it("같은 씨앗이면 늘 같은 배치 (서버와 브라우저 화면이 같아야 함)", () => {
    expect(rainDrops(10, 3)).toEqual(rainDrops(10, 3));
    expect(rainDrops(10, 3)).not.toEqual(rainDrops(10, 4));
  });

  it("개수와 값의 범위", () => {
    const drops = rainDrops();
    expect(drops).toHaveLength(RAIN_DROP_COUNT);
    for (const d of drops) {
      expect(d.x).toBeGreaterThanOrEqual(0);
      expect(d.x).toBeLessThanOrEqual(100);
      expect(d.seconds).toBeGreaterThanOrEqual(0.7);
      expect(d.seconds).toBeLessThanOrEqual(1.4);
      expect(d.opacity).toBeGreaterThan(0);
      expect(d.opacity).toBeLessThanOrEqual(1);
    }
  });

  it("빠르기가 제각각이라 한꺼번에 규칙적으로 떨어지지 않는다", () => {
    const periods = new Set(rainDrops().map((d) => d.seconds));
    expect(periods.size).toBeGreaterThan(RAIN_DROP_COUNT / 2);
  });
});

describe("parseWeather", () => {
  it("아는 값은 그대로, 모르는 값과 빈 값은 맑음", () => {
    expect(parseWeather("rain")).toBe("rain");
    expect(parseWeather("snow")).toBe("clear");
    expect(parseWeather(undefined)).toBe("clear");
    expect(parseWeather(["rain", "clear"])).toBe("clear");
  });
});

describe("skyLayers", () => {
  it("맑은 낮: 해가 또렷하고 구름·별·비 없음", () => {
    expect(skyLayers("day", "clear")).toEqual({ bodyOpacity: 1, starOpacity: 0, clouds: 0, overcast: false, rain: false });
  });

  it("맑은 밤에만 별이 보인다", () => {
    expect(skyLayers("night", "clear").starOpacity).toBe(1);
    expect(skyLayers("sunset", "clear").starOpacity).toBe(0);
  });

  it("구름 많음: 구름이 가장 많고, 해·별이 조금 가려진다", () => {
    const sky = skyLayers("night", "cloudy");
    expect(sky.clouds).toBe(CLOUD_LAYOUT.length);
    expect(sky.bodyOpacity).toBeLessThan(1);
    expect(sky.starOpacity).toBeLessThan(1);
    expect(sky.overcast).toBe(false);
  });

  it("흐림: 흐린 막이 덮고 별은 사라진다", () => {
    const sky = skyLayers("night", "overcast");
    expect(sky.overcast).toBe(true);
    expect(sky.starOpacity).toBe(0);
    expect(sky.rain).toBe(false);
  });

  it("비: 흐린 막 + 빗줄기, 해·달은 안 보인다 (일출·일몰에도 똑같이)", () => {
    for (const mood of ["sunrise", "day", "sunset", "night"] as const) {
      const sky = skyLayers(mood, "rain");
      expect(sky).toMatchObject({ overcast: true, rain: true, bodyOpacity: 0 });
    }
  });
});
