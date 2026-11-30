// 해안 명소 목록을 거르고 글자로 바꾸는 순수 함수들. 화면 없이 테스트합니다(coast.test.ts).

/** 해안 명소 종류. docs/spec.md 의 "용어" 표와 같습니다. */
export const KINDS = ["해변", "포구", "해안도로", "등대", "해안 절경"] as const;
export type Kind = (typeof KINDS)[number];

/** 칩에서 고르는 값. "전체" 는 종류로 거르지 않는다는 뜻입니다. */
export type KindFilter = Kind | "전체";

export type CoastSpot = {
  id: string;
  name: string;
  kind: Kind;
  summary: string;
  imageUrl: string | null;
  /** 기준 위치에서 차로 걸리는 예상 시간(분) — 지금은 테스트 값 */
  minutes: number;
  /** 도로 거리(km) — 지금은 테스트 값 */
  km: number;
  sunriseSpot: boolean;
  sunsetSpot: boolean;
  hasStreetView: boolean;
};

/** 거리 단계(분). "더 가까이" / "더 멀리" 버튼이 이 안에서 한 칸씩 움직입니다. */
export const STEPS = [5, 10, 20, 30] as const;
export type Step = (typeof STEPS)[number];
export const DEFAULT_STEP: Step = 10;

/** 한 번에 보여 주는 최대 개수 */
export const MAX_RESULTS = 10;

/** 한 단계 가까이(-1) 또는 멀리(+1). 양 끝이면 그대로 둡니다. */
export function moveStep(step: Step, direction: -1 | 1): Step {
  const index = STEPS.indexOf(step) + direction;
  return STEPS[Math.min(Math.max(index, 0), STEPS.length - 1)];
}

/** 다음(더 먼) 단계. 이미 가장 멀면 null — "넓혀 보기" 버튼을 숨길 때 씁니다. */
export function nextStep(step: Step): Step | null {
  const index = STEPS.indexOf(step);
  return index < STEPS.length - 1 ? STEPS[index + 1] : null;
}

/** 이동 시간 안에 드는 명소만, 가까운 순으로, 최대 MAX_RESULTS 개 */
export function filterSpots(spots: CoastSpot[], step: Step, kind: KindFilter): CoastSpot[] {
  return spots
    .filter((spot) => spot.minutes <= step && (kind === "전체" || spot.kind === kind))
    .sort((a, b) => a.minutes - b.minutes)
    .slice(0, MAX_RESULTS);
}

/** "차로 약 7분 · 4.2km" — 어림값이라 "약" 을 붙입니다. */
export function formatTrip(minutes: number, km: number): string {
  return `차로 약 ${Math.round(minutes)}분 · ${km.toFixed(1)}km`;
}

/** 남은 시간을 사람이 읽기 쉽게: 64 → "1시간 4분 남음", 40 → "40분 남음", 0 이하 → "지금" */
export function formatRemaining(minutes: number): string {
  const total = Math.round(minutes);
  if (total <= 0) return "지금";
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `${rest}분 남음`;
  if (rest === 0) return `${hours}시간 남음`;
  return `${hours}시간 ${rest}분 남음`;
}

/** 해 시간대 정보. 해 시간대가 아니면 null 입니다. */
export type SunInfo = {
  type: "sunrise" | "sunset";
  /** 오늘 일출(일몰) 시각 "18:12" */
  time: string;
  remainingMinutes: number;
  /** 닿을 수 있는 명소가 없을 때 안내할 다음 해 시각 */
  next: { type: "sunrise" | "sunset"; time: string };
};

/** 페이지 분위기(배경 색): 일출 시간대 · 낮(바다) · 일몰 시간대 · 밤 */
export type Mood = "sunrise" | "day" | "sunset" | "night";

/** 해 시간대가 먼저, 그다음 밤인지, 둘 다 아니면 낮 */
export function moodOf(sun: SunInfo | null, night: boolean): Mood {
  if (sun) return sun.type;
  return night ? "night" : "day";
}

/** "sunrise" → "일출" */
export function sunLabel(type: SunInfo["type"]): string {
  return type === "sunrise" ? "일출" : "일몰";
}

/** 해가 뜨거나 지기 전에 도착할 수 있는 명소만 (이동 시간 < 남은 시간) */
export function reachableBefore(spots: CoastSpot[], remainingMinutes: number, limit = 3): CoastSpot[] {
  return spots
    .filter((spot) => spot.minutes < remainingMinutes)
    .sort((a, b) => a.minutes - b.minutes)
    .slice(0, limit);
}
