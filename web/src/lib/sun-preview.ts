// 일출 · 일몰 명소 추천의 디자인 확인용 예시 값 (실제 계산이 아님).
// 다음 단계에서 서버가 오늘의 해돋이 · 해넘이 시각 · 그 무렵 날씨 · 오름 방향으로 이 자리를 채웁니다.
// 모든 경우는 /preview/sun-spots 에서, 지금 시각 기준 한 가지는 /?preview=spots 에서 봅니다.
import { spotPlanAt, type SpotPlan, type SunEvent } from "./sun";
import { canSeeSun, type SkyWeather } from "./sun-weather";

/** 예시 해돋이 · 해넘이 시각 (12월 초 제주) */
export const SUN_TIMES = { sunrise: "07:21", sunset: "17:24" } as const;

/** 해를 볼 수 있을 때 추천할 명소 3곳: 일출은 동쪽 바다, 일몰은 서쪽 바다를 보는 오름 (오름 이름은 실제 자료의 이름) */
export const SPOT_PICKS: Record<SunEvent, { name: string; facing: string }[]> = {
  sunrise: [
    { name: "성산일출봉", facing: "동쪽 바다" },
    { name: "지미봉", facing: "동쪽 바다" },
    { name: "용눈이오름", facing: "동쪽 들판" },
  ],
  sunset: [
    { name: "새별오름", facing: "서쪽 들판" },
    { name: "수월봉", facing: "서쪽 바다" },
    { name: "송악산", facing: "남서쪽 바다" },
  ],
};

export type BadWeather = Exclude<SkyWeather, "clear">;

/** 흐리거나 비가 올 때 명소 대신 권하는 오름 3곳과 그 까닭 */
export const ALT_PICKS: Record<BadWeather, { name: string; note: string }[]> = {
  cloudy: [
    { name: "거문오름", note: "삼나무 숲길이라 흐린 날에도 운치 있어요" },
    { name: "물영아리", note: "물안개 낀 습지 오름이 더 신비로워요" },
    { name: "민오름", note: "숲 그늘 따라 천천히 걷기 좋아요" },
  ],
  rain: [
    { name: "도두봉", note: "15분이면 다녀오는 짧은 계단길" },
    { name: "사라봉", note: "시내에서 가깝고 길이 잘 닦여 있어요" },
    { name: "별도봉", note: "비 그친 뒤 바다 산책길로 이어져요" },
  ],
};

/** 흐리거나 비 올 때 돌하르방이 들려주는 오름 이야기 */
export const OREUM_TIPS: Record<BadWeather, string> = {
  cloudy: "오름은 화산이 터질 때 생긴 작은 산이에요. 제주에는 368개나 있답니다.",
  rain: "비 온 뒤 오름 흙길은 미끄러워요. 나무 계단이 놓인 오름이 더 안전해요.",
};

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

/** 지금 시각 · 날씨로 일출 · 일몰 명소 카드에 넘길 값을 만듭니다. 이름이 자료에 없는 오름은 뺍니다 */
export function sunSpotsPreview<T extends { name: string }>(
  oreums: T[],
  now: string,
  weather: SkyWeather,
): {
  plan: SpotPlan;
  time: string;
  spots: { oreum: T; facing: string }[];
  alternatives: { oreum: T; note: string }[];
  tip: string;
} {
  const plan = spotPlanAt(now, SUN_TIMES.sunrise, SUN_TIMES.sunset);
  const find = (name: string) => oreums.find((o) => o.name === name);
  const bad: BadWeather = weather === "rain" ? "rain" : "cloudy";
  return {
    plan,
    time: SUN_TIMES[plan.kind],
    spots: SPOT_PICKS[plan.kind].flatMap(({ name, facing }) => {
      const oreum = find(name);
      return oreum ? [{ oreum, facing }] : [];
    }),
    alternatives: canSeeSun(weather)
      ? []
      : ALT_PICKS[bad].flatMap(({ name, note }) => {
          const oreum = find(name);
          return oreum ? [{ oreum, note }] : [];
        }),
    tip: canSeeSun(weather) ? "" : OREUM_TIPS[bad],
  };
}
