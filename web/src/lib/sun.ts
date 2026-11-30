// 일출·일몰 시각과 "지금이 해 시간대인지"를 계산하는 순수 함수들. (sun.test.ts)
//
// 왜 화면에서 계산하나: 지금은 프론트엔드만 만드는 단계라 서버가 없습니다.
// 2단계에서 서버의 /sun 주소가 생기면 그 응답으로 바꾸고, 이 계산은 서버로 옮깁니다.
//
// 계산식은 미국 해양대기청(NOAA)의 간단한 태양 위치 식입니다. 오차는 보통 1~2분입니다.
import type { SunInfo } from "./coast";

/** 해 시간대: 일출·일몰 120분 전부터 30분 후까지 (docs/spec.md F3) */
export const SUN_WINDOW_BEFORE = 120;
export const SUN_WINDOW_AFTER = 30;

/** 한국 표준시(KST)는 UTC 보다 9시간(540분) 빠릅니다. 제주 서비스라 KST 로 고정합니다. */
const KST_OFFSET_MINUTES = 9 * 60;

const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** KST 기준 날짜(연·월·일)와 하루 중 분(0~1439)을 꺼냅니다. */
export function kstParts(now: Date) {
  const shifted = new Date(now.getTime() + KST_OFFSET_MINUTES * 60_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

/**
 * 그날의 일출·일몰 시각을 KST 하루 중 분(예: 437 = 07:17)으로 돌려줍니다.
 * year·month(0부터)·day 는 KST 날짜입니다.
 */
export function sunTimes(year: number, month: number, day: number, lat: number, lng: number) {
  const startOfYear = Date.UTC(year, 0, 1);
  const dayOfYear = Math.floor((Date.UTC(year, month, day) - startOfYear) / 86_400_000) + 1;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);

  // 균시차(분): 해가 시계보다 앞서거나 뒤처지는 정도
  const eqTime =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));

  // 적위(라디안): 해가 적도에서 남북으로 얼마나 기울었나
  const decl =
    0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);

  // 해가 지평선에 걸리는 시간각. 90.833° 는 대기 굴절과 해의 크기를 감안한 값
  const latR = rad(lat);
  const hourAngle = deg(
    Math.acos(Math.cos(rad(90.833)) / (Math.cos(latR) * Math.cos(decl)) - Math.tan(latR) * Math.tan(decl)),
  );

  const sunriseUtc = 720 - 4 * (lng + hourAngle) - eqTime;
  const sunsetUtc = 720 - 4 * (lng - hourAngle) - eqTime;
  return { sunrise: sunriseUtc + KST_OFFSET_MINUTES, sunset: sunsetUtc + KST_OFFSET_MINUTES };
}

/** 하루 중 분 → "07:21" */
export function formatClock(minutesOfDay: number): string {
  const total = ((Math.round(minutesOfDay) % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** 밤인지: 일몰 시간대가 끝난 뒤(일몰 30분 후)부터 일출 시간대가 시작되기 전(일출 2시간 전)까지 */
export function isNight(now: Date, lat: number, lng: number): boolean {
  const { year, month, day, minutes } = kstParts(now);
  const today = sunTimes(year, month, day, lat, lng);
  return minutes > today.sunset + SUN_WINDOW_AFTER || minutes < today.sunrise - SUN_WINDOW_BEFORE;
}

/** 지금이 해 시간대면 그 정보를, 아니면 null 을 돌려줍니다. */
export function currentSun(now: Date, lat: number, lng: number): SunInfo | null {
  const { year, month, day, minutes } = kstParts(now);
  const today = sunTimes(year, month, day, lat, lng);

  const inWindow = (target: number) =>
    minutes >= target - SUN_WINDOW_BEFORE && minutes <= target + SUN_WINDOW_AFTER;

  if (inWindow(today.sunrise)) {
    return {
      type: "sunrise",
      time: formatClock(today.sunrise),
      remainingMinutes: Math.round(today.sunrise - minutes),
      next: { type: "sunset", time: formatClock(today.sunset) },
    };
  }

  if (inWindow(today.sunset)) {
    const tomorrow = new Date(Date.UTC(year, month, day + 1));
    const next = sunTimes(tomorrow.getUTCFullYear(), tomorrow.getUTCMonth(), tomorrow.getUTCDate(), lat, lng);
    return {
      type: "sunset",
      time: formatClock(today.sunset),
      remainingMinutes: Math.round(today.sunset - minutes),
      next: { type: "sunrise", time: formatClock(next.sunrise) },
    };
  }

  return null;
}
