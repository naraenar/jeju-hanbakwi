// 일출 · 일몰 명소 추천의 디자인 확인용 예시 값. 실제 화면은 서버(GET /sun-times)의 시각 · 날씨를 씁니다.
// 모든 경우는 /preview/sun-spots 에서, 한 경우는 /?preview=spots-<경우 이름> 으로 봅니다.
import { spotPlanAt, type SpotPlan } from "./sun";
import { pickSpots } from "./sun-picks";
import type { SkyWeather } from "./sun-weather";

/** 예시 해돋이 · 해넘이 시각 (12월 초 제주) */
export const SUN_TIMES = { sunrise: "07:21", sunset: "17:24" } as const;

/** 디자인 확인용 경우 하나: 지금 시각 · 그 무렵 날씨 · 기온 */
export type SunCase = { id: string; title: string; now: string; weather: SkyWeather; tempC: number };

/** 모든 경우: 하늘(노을 · 밤 · 새벽) × 날씨(맑음 · 흐림 · 비) + 더운 날(손풍기) */
export const SUN_CASES: SunCase[] = [
  { id: "sunset-clear", title: "낮 → 일몰 명소 · 맑음", now: "15:12", weather: "clear", tempC: 9 },
  { id: "sunset-cloudy", title: "낮 → 일몰 · 흐림 (다른 오름 추천)", now: "15:12", weather: "cloudy", tempC: 8 },
  { id: "sunset-rain", title: "낮 → 일몰 · 비 (다른 오름 추천)", now: "15:12", weather: "rain", tempC: 8 },
  { id: "night-clear", title: "밤 → 일출 명소 · 맑음", now: "22:40", weather: "clear", tempC: 3 },
  { id: "night-cloudy", title: "밤 → 일출 · 흐림 (다른 오름 추천)", now: "22:40", weather: "cloudy", tempC: 4 },
  { id: "night-rain", title: "밤 → 일출 · 비 (다른 오름 추천)", now: "22:40", weather: "rain", tempC: 5 },
  { id: "dawn-clear", title: "새벽(해 뜨기 1시간 전) → 일출 명소 · 맑음", now: "06:35", weather: "clear", tempC: 2 },
  { id: "dawn-cloudy", title: "새벽 → 일출 · 흐림 (다른 오름 추천)", now: "06:35", weather: "cloudy", tempC: 4 },
  { id: "dawn-rain", title: "새벽 → 일출 · 비 (다른 오름 추천)", now: "06:35", weather: "rain", tempC: 5 },
  { id: "summer-sunset", title: "여름 낮 → 일몰 명소 · 맑음 · 더움 (손풍기)", now: "16:40", weather: "clear", tempC: 30 },
];

/** 예시 시각 · 날씨로 일출 · 일몰 명소 카드에 넘길 값을 만듭니다 */
export function sunSpotsPreview<T extends { name: string }>(
  oreums: T[],
  now: string,
  weather: SkyWeather,
): { plan: SpotPlan; time: string } & ReturnType<typeof pickSpots<T>> {
  const plan = spotPlanAt(now, SUN_TIMES.sunrise, SUN_TIMES.sunset);
  return { plan, time: SUN_TIMES[plan.kind], ...pickSpots(oreums, plan.kind, weather) };
}
