import { describe, expect, it } from "vitest";
import { ALT_PICKS, SPOT_PICKS } from "./sun-picks";
import { SUN_CASES, sunSpotsPreview } from "./sun-preview";

// 예시 오름 이름들 (실제 자료의 이름)
const all = [...SPOT_PICKS.sunrise, ...SPOT_PICKS.sunset, ...ALT_PICKS.cloudy, ...ALT_PICKS.rain].map((p, i) => ({ id: i, name: p.name }));

describe("sunSpotsPreview", () => {
  it("맑은 낮: 일몰 명소 3곳, 다른 오름 없음", () => {
    const v = sunSpotsPreview(all, "15:12", "clear");
    expect(v.plan.kind).toBe("sunset");
    expect(v.time).toBe("17:24");
    expect(v.spots.map((s) => s.oreum.name)).toEqual(["새별오름", "수월봉", "송악산"]);
    expect(v.alternatives).toEqual([]);
  });

  it("비 오는 밤: 일출 명소 대신 비 오는 날 오름 3곳과 이야기", () => {
    const v = sunSpotsPreview(all, "22:40", "rain");
    expect(v.plan).toMatchObject({ kind: "sunrise", sky: "night" });
    expect(v.alternatives.map((a) => a.oreum.name)).toEqual(["도두봉", "사라봉", "별도봉"]);
    expect(v.tip).toContain("미끄러워요");
  });

  it("자료에 없는 이름은 빼고 보여 준다 (화면이 죽지 않게)", () => {
    expect(sunSpotsPreview([], "06:35", "cloudy").alternatives).toEqual([]);
  });

  it("모든 경우: 노을 · 밤 · 새벽 × 맑음 · 흐림 · 비 + 더운 날", () => {
    const skies = SUN_CASES.map((c) => `${sunSpotsPreview(all, c.now, c.weather).plan.sky}-${c.weather}`);
    for (const sky of ["sunset", "night", "dawn"]) for (const w of ["clear", "cloudy", "rain"]) expect(skies).toContain(`${sky}-${w}`);
    expect(SUN_CASES.some((c) => c.tempC >= 27)).toBe(true);
  });
});
