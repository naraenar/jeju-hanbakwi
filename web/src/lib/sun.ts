// 해돋이 · 해넘이 안내에 쓰는 글자 만들기 (순수 함수, sun.test.ts)

export type SunEvent = "sunrise" | "sunset";

/** "07:21" → "오전 7:21", "17:24" → "오후 5:24", "12:05" → "오후 12:05" */
export function formatClock(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${hour}:${String(m).padStart(2, "0")}`;
}

/** 남은 분 → "48분", "1시간", "1시간 12분" */
export function formatRemaining(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest}분`;
  return rest === 0 ? `${h}시간` : `${h}시간 ${rest}분`;
}

/** "07:21" → 441 (하루 중 몇 분째) */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/**
 * 지금 추천할 명소: 해가 진 뒤 ~ 다음 해 뜨기 전에는 일출 명소, 해가 뜬 뒤 ~ 해 지기 전에는 일몰 명소.
 * day 는 그 해돋이 · 해넘이가 오늘인지 내일인지 (해가 진 뒤에 보는 해돋이는 내일)
 */
export function spotTimingAt(now: string, sunrise: string, sunset: string): { kind: SunEvent; day: "오늘" | "내일" } {
  const t = toMinutes(now);
  if (t < toMinutes(sunrise)) return { kind: "sunrise", day: "오늘" };
  if (t < toMinutes(sunset)) return { kind: "sunset", day: "오늘" };
  return { kind: "sunrise", day: "내일" };
}

/** 일출 · 일몰 명소 카드의 하늘: 해 뜬 뒤 ~ 해 지기 전은 노을, 해 진 뒤 ~ 해 뜨기 1시간 전은 밤, 그 뒤 해 뜰 때까지는 새벽 */
export type SkyMood = "sunset" | "night" | "dawn";

/** 새벽 하늘로 바뀌는 때: 해 뜨기 이만큼(분) 전부터 */
export const DAWN_MINUTES = 60;

export type SpotPlan = {
  kind: SunEvent;
  day: "오늘" | "내일";
  sky: SkyMood;
  /** 해돋이 · 해넘이까지 남은 분 (자정을 넘어도 이어서 셉니다) */
  minutesLeft: number;
};

/**
 * 지금 시각으로 일출 · 일몰 명소 카드의 내용을 고릅니다.
 * - 해 뜬 뒤 ~ 해 지기 전: 일몰 명소, 노을 하늘
 * - 해 진 뒤 ~ 해 뜨기 1시간 전: 일출 명소, 밤하늘
 * - 해 뜨기 1시간 전 ~ 해 뜰 때: 일출 명소, 새벽 하늘
 */
export function spotPlanAt(now: string, sunrise: string, sunset: string): SpotPlan {
  const t = toMinutes(now);
  const rise = toMinutes(sunrise);
  const set = toMinutes(sunset);
  const { kind, day } = spotTimingAt(now, sunrise, sunset);
  if (kind === "sunset") return { kind, day, sky: "sunset", minutesLeft: set - t };
  // 해 진 뒤 자정 전이면 내일 해돋이까지: 오늘 남은 분 + 내일 해 뜨는 시각
  const minutesLeft = day === "내일" ? 24 * 60 - t + rise : rise - t;
  return { kind, day, sky: minutesLeft <= DAWN_MINUTES ? "dawn" : "night", minutesLeft };
}

/** 서버(GET /sun-times)가 주는 하루치: 해돋이(동쪽) · 해넘이(서쪽) 시각과 그 무렵 날씨 */
export type SunWeatherAt = { sky: "clear" | "cloudy" | "rain"; label: string; tempC: number };
export type SunDayTimes = {
  date: string;
  sunrise: string;
  sunset: string;
  sunriseWeather: SunWeatherAt;
  sunsetWeather: SunWeatherAt;
};

/**
 * 사용자의 지금 시각과 서버의 오늘 · 내일 시각으로 카드 내용을 고릅니다.
 * 해가 진 뒤에는 내일 해돋이 시각(오늘과 1분쯤 다름)과 내일 해돋이 무렵 날씨를 씁니다.
 * 오늘 자료가 없으면 null (화면은 카드를 감춥니다).
 */
export function sunNow(now: string, days: SunDayTimes[]): { plan: SpotPlan; time: string; weather: SunWeatherAt } | null {
  const [today, tomorrow] = days;
  if (!today) return null;
  const plan = spotPlanAt(now, today.sunrise, today.sunset);
  if (plan.kind === "sunset") return { plan, time: today.sunset, weather: today.sunsetWeather };
  if (plan.day === "오늘") return { plan, time: today.sunrise, weather: today.sunriseWeather };
  // 해 진 뒤: 내일 해돋이 (내일 자료가 없으면 오늘 시각 · 날씨로 어림)
  const next = tomorrow ?? today;
  const minutesLeft = 24 * 60 - toMinutes(now) + toMinutes(next.sunrise);
  return {
    plan: { ...plan, minutesLeft, sky: minutesLeft <= DAWN_MINUTES ? "dawn" : "night" },
    time: next.sunrise,
    weather: next.sunriseWeather,
  };
}

/** 한국 시간으로 지금 "HH:MM" (서버가 어느 나라에 있든 제주 기준) */
export function seoulClock(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
}
