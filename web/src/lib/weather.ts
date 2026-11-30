// 날씨에 따라 하늘에 무엇을 얼마나 보여 줄지 정하는 순수 함수들. (weather.test.ts)
// 날씨 값은 나중에 서버(/weather)가 날씨 API 를 불러 이 네 가지 중 하나로 돌려줄 예정입니다.
// 기상청 하늘 상태(맑음 · 구름많음 · 흐림)와 비 여부에 맞췄습니다.
import type { Mood } from "./coast";

export const WEATHERS = ["clear", "cloudy", "overcast", "rain"] as const;
export type Weather = (typeof WEATHERS)[number];

export const WEATHER_LABEL: Record<Weather, string> = {
  clear: "맑음",
  cloudy: "구름 많음",
  overcast: "흐림",
  rain: "비",
};

/** 주소의 ?weather= 값을 날씨로. 모르는 값이면 맑음 */
export function parseWeather(value: string | string[] | undefined): Weather {
  return (WEATHERS as readonly string[]).includes(value as string) ? (value as Weather) : "clear";
}

/** 하늘에 놓을 것들 */
export type SkyLayers = {
  /** 해(낮·일출·일몰) 또는 달(밤)의 진하기. 0 이면 안 보임 */
  bodyOpacity: number;
  /** 별의 진하기 (밤에만) */
  starOpacity: number;
  /** 구름 개수 */
  clouds: number;
  /** 하늘 전체를 회색으로 덮는 흐림 막 */
  overcast: boolean;
  /** 빗줄기 */
  rain: boolean;
};

export function skyLayers(mood: Mood, weather: Weather): SkyLayers {
  const night = mood === "night";
  switch (weather) {
    case "clear":
      return { bodyOpacity: 1, starOpacity: night ? 1 : 0, clouds: 0, overcast: false, rain: false };
    case "cloudy": // 구름 사이로 해·달·별이 보임
      return { bodyOpacity: 0.85, starOpacity: night ? 0.45 : 0, clouds: CLOUD_LAYOUT.length, overcast: false, rain: false };
    case "overcast": // 해는 흐린 막 뒤로 겨우 비침, 별은 안 보임
      return { bodyOpacity: 0.2, starOpacity: 0, clouds: 5, overcast: true, rain: false };
    case "rain":
      return { bodyOpacity: 0, starOpacity: 0, clouds: 5, overcast: true, rain: true };
  }
}

/**
 * 빗방울 하나 — 화면 위에서 아래로 곧게 떨어집니다.
 * 가로 자리·길이·빠르기·출발 시각이 제각각이라 줄 맞춰 내리지 않고 불규칙하게 보입니다.
 */
export type RainDrop = {
  /** 가로 자리(%) */
  x: number;
  /** 빗줄기 길이(px) */
  length: number;
  /** 화면 위에서 아래까지 떨어지는 데 걸리는 시간(초). 짧을수록 빠름 */
  seconds: number;
  /** 출발을 늦추는 시간(초) — 다 같이 떨어지지 않게 */
  delay: number;
  /** 진하기 (가까운 빗방울은 진하고, 먼 빗방울은 옅게) */
  opacity: number;
};

/** 빗방울 개수 */
export const RAIN_DROP_COUNT = 70;

/**
 * 씨앗(seed)이 같으면 늘 같은 순서로 나오는 난수. (mulberry32)
 * Math.random 을 쓰면 서버와 브라우저가 그린 화면이 달라져 오류가 나므로 이걸 씁니다.
 */
function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 흩어진 빗방울 목록. 같은 seed 면 늘 같은 배치입니다. */
export function rainDrops(count = RAIN_DROP_COUNT, seed = 7): RainDrop[] {
  const random = seededRandom(seed);
  const between = (min: number, max: number) => min + random() * (max - min);
  return Array.from({ length: count }, () => ({
    x: Math.round(between(0, 100) * 10) / 10,
    length: Math.round(between(16, 34)),
    seconds: Math.round(between(0.7, 1.4) * 100) / 100,
    delay: Math.round(between(0, 1.4) * 100) / 100,
    opacity: Math.round(between(0.35, 0.85) * 100) / 100,
  }));
}

/**
 * 구름 자리(페이지 위에서부터 px, 가로는 %). 크기·흐르는 속도가 서로 달라야 자연스럽습니다.
 * 인사말 글자(왼쪽 위)를 가리지 않도록 위쪽 구름은 오른쪽에 둡니다.
 * 흐림·비에서는 앞쪽 5개만 씁니다.
 */
export const CLOUD_LAYOUT = [
  { top: 30, left: 58, width: 320, seconds: 140 },
  { top: 380, left: -6, width: 380, seconds: 170 },
  { top: 560, left: 52, width: 420, seconds: 150 },
  { top: 140, left: 82, width: 260, seconds: 120 },
  { top: 760, left: 18, width: 360, seconds: 190 },
  { top: 250, left: 40, width: 220, seconds: 110 },
  { top: 880, left: 70, width: 300, seconds: 160 },
] as const;
