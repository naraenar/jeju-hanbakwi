import { describe, expect, it } from "vitest";
import { currentSun, formatClock, isNight, kstParts, sunTimes } from "./sun";

// 제주시청 부근
const LAT = 33.4996;
const LNG = 126.5312;

/** "HH:MM" → 하루 중 분 */
const at = (clock: string) => {
  const [h, m] = clock.split(":").map(Number);
  return h * 60 + m;
};

/** KST 시각으로 Date 만들기 */
const kst = (y: number, m: number, d: number, clock: string) =>
  new Date(Date.UTC(y, m - 1, d) + (at(clock) - 9 * 60) * 60_000);

// 기대값은 "남중 시각(경도 보정) ± 낮 길이의 절반"으로 따로 어림한 값입니다. 5분 안쪽이면 통과.
// 예) 하지: 남중 약 12:36, 낮 길이 약 14시간 24분 → 05:24 / 19:48
describe("sunTimes — 제주 일출·일몰", () => {
  const cases: [string, number, number, string, string][] = [
    ["하지", 6, 21, "05:24", "19:48"],
    ["동지", 12, 22, "07:35", "17:29"],
    ["춘분 무렵", 3, 20, "06:38", "18:45"],
  ];

  for (const [name, m, d, rise, set] of cases) {
    it(name, () => {
      const t = sunTimes(2026, m - 1, d, LAT, LNG);
      expect(Math.abs(t.sunrise - at(rise)), `일출 ${formatClock(t.sunrise)}`).toBeLessThanOrEqual(5);
      expect(Math.abs(t.sunset - at(set)), `일몰 ${formatClock(t.sunset)}`).toBeLessThanOrEqual(5);
    });
  }
});

describe("formatClock", () => {
  it("두 자리로 맞춘다", () => {
    expect(formatClock(441)).toBe("07:21");
    expect(formatClock(1092.4)).toBe("18:12");
  });
});

describe("kstParts", () => {
  it("UTC 15시는 KST 다음 날 0시", () => {
    expect(kstParts(new Date(Date.UTC(2026, 0, 1, 15, 0)))).toEqual({ year: 2026, month: 0, day: 2, minutes: 0 });
  });
});

describe("currentSun — 해 시간대 판단 (동지 기준: 일출 약 07:38, 일몰 약 17:31)", () => {
  it("한낮에는 해 시간대가 아니다", () => {
    expect(currentSun(kst(2026, 12, 22, "12:00"), LAT, LNG)).toBeNull();
  });

  it("한밤에도 아니다", () => {
    expect(currentSun(kst(2026, 12, 22, "23:00"), LAT, LNG)).toBeNull();
  });

  it("일출 1시간 전은 일출 시간대, 다음은 오늘 일몰", () => {
    const sun = currentSun(kst(2026, 12, 22, "06:38"), LAT, LNG);
    expect(sun?.type).toBe("sunrise");
    expect(sun?.remainingMinutes).toBeGreaterThan(50);
    expect(sun?.next.type).toBe("sunset");
  });

  it("일몰 직후 20분까지는 일몰 시간대 (남은 시간은 0 이하)", () => {
    const sun = currentSun(kst(2026, 12, 22, "17:50"), LAT, LNG);
    expect(sun?.type).toBe("sunset");
    expect(sun?.remainingMinutes).toBeLessThanOrEqual(0);
    expect(sun?.next.type).toBe("sunrise");
  });

  it("일몰 2시간보다 더 전이면 아니다", () => {
    expect(currentSun(kst(2026, 12, 22, "15:00"), LAT, LNG)).toBeNull();
  });
});

describe("isNight — 일몰 30분 후 ~ 일출 2시간 전 (동지 기준)", () => {
  it("밤 11시와 새벽 3시는 밤", () => {
    expect(isNight(kst(2026, 12, 22, "23:00"), LAT, LNG)).toBe(true);
    expect(isNight(kst(2026, 12, 22, "03:00"), LAT, LNG)).toBe(true);
  });

  it("한낮과 해 시간대는 밤이 아니다", () => {
    expect(isNight(kst(2026, 12, 22, "12:00"), LAT, LNG)).toBe(false);
    expect(isNight(kst(2026, 12, 22, "06:38"), LAT, LNG)).toBe(false); // 일출 시간대
    expect(isNight(kst(2026, 12, 22, "17:50"), LAT, LNG)).toBe(false); // 일몰 시간대
  });

  it("일몰 시간대가 끝나면(일몰 약 17:29 + 30분 뒤) 밤", () => {
    expect(isNight(kst(2026, 12, 22, "18:10"), LAT, LNG)).toBe(true);
  });
});
