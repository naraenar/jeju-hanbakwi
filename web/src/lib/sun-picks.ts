// 일출 · 일몰 명소 추천에 보여 줄 오름 고르기 (순수 함수, sun-preview.test.ts 에서 함께 시험)
// 명소는 해 뜨는 동쪽 · 해 지는 서쪽 바다를 보는 오름을 골라 둔 목록이고, 흐리거나 비 오면 그날 걷기 좋은 오름으로 바꿉니다.
import type { SunEvent } from "./sun";
import { canSeeSun, type SkyWeather } from "./sun-weather";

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

/** 해돋이 · 해넘이 쪽과 날씨로 카드에 보여 줄 오름을 고릅니다. 이름이 자료에 없는 오름은 뺍니다(화면이 죽지 않게) */
export function pickSpots<T extends { name: string }>(
  oreums: T[],
  kind: SunEvent,
  weather: SkyWeather,
): { spots: { oreum: T; facing: string }[]; alternatives: { oreum: T; note: string }[]; tip: string } {
  const find = (name: string) => oreums.find((o) => o.name === name);
  const clear = canSeeSun(weather);
  const bad: BadWeather = weather === "rain" ? "rain" : "cloudy";
  return {
    spots: SPOT_PICKS[kind].flatMap(({ name, facing }) => {
      const oreum = find(name);
      return oreum ? [{ oreum, facing }] : [];
    }),
    alternatives: clear
      ? []
      : ALT_PICKS[bad].flatMap(({ name, note }) => {
          const oreum = find(name);
          return oreum ? [{ oreum, note }] : [];
        }),
    tip: clear ? "" : OREUM_TIPS[bad],
  };
}
