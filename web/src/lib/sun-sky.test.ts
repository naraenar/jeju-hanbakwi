import { describe, expect, it } from "vitest";
import type { SkyMood } from "./sun";
import { skyBands } from "./sun-sky";

const SKIES: SkyMood[] = ["sunset", "night", "dawn"];

describe("skyBands (펠트 하늘 띠)", () => {
  it("남색은 맨 위에만, 카드 높이의 1/3 을 넘지 않는다 (모든 하늘 · 날씨)", () => {
    for (const sky of SKIES) {
      for (const clear of [true, false]) {
        const bands = skyBands(sky, clear);
        const navy = bands.filter((b) => b.fill === "fill-sky-navy");
        if (navy.length === 0) continue;
        expect(bands[0].fill).toBe("fill-sky-navy");
        expect(bands[1].top).toBeLessThanOrEqual(100 / 3 + 0.5);
      }
    }
  });

  it("일몰은 남색 → 보라 → 분홍으로 내려간다", () => {
    expect(skyBands("sunset", true).map((b) => b.fill)).toEqual(["fill-sky-navy", "fill-twilight-purple", "fill-twilight-mauve", "fill-twilight-pink"]);
  });

  it("흐린 일몰도 네 겹 회색 띠로, 아래로 갈수록 밝아진다", () => {
    expect(skyBands("sunset", false).map((b) => b.fill)).toEqual(["fill-cloudy-slate", "fill-cloud-grey", "fill-cloudy-mist", "fill-cloudy-sky"]);
  });

  it("일출은 아래로 갈수록 붉어지고, 새벽은 밤보다 남색이 짧다", () => {
    for (const sky of ["night", "dawn"] as const) {
      expect(skyBands(sky, true).at(-1)?.fill).toBe("fill-sunrise-ember");
    }
    expect(skyBands("dawn", true)[1].top).toBeLessThan(skyBands("night", true)[1].top);
  });

  it("띠는 위에서 아래로 차례대로 놓인다", () => {
    for (const sky of SKIES) for (const clear of [true, false]) {
      const tops = skyBands(sky, clear).map((b) => b.top);
      expect(tops).toEqual([...tops].sort((a, b) => a - b));
    }
  });
});
