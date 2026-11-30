// 오름 자료의 모양과, 검색·추천 규칙을 담은 순수 함수들. 화면 없이 테스트합니다(oreum.test.ts).
// docs/spec.md 의 F3(검색) · F4(추천) 규칙을 그대로 옮겼습니다.

export type Difficulty = "easy" | "normal" | "hard";

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "쉬움",
  normal: "보통",
  hard: "어려움",
};

/** 난이도 순서 (쉬움 0 → 어려움 2). 추천에서 "알맞은 난이도"와의 거리를 잴 때 씁니다. */
const DIFFICULTY_RANK: Record<Difficulty, number> = { easy: 0, normal: 1, hard: 2 };

/** 섬 안에서 어느 쪽인지 — 추천 4번 질문(동쪽·서쪽)에 씁니다 */
export type Area = "동" | "서" | "남" | "북" | "중산간";

export type Oreum = {
  id: string;
  name: string;
  /** "제주시 애월읍" 처럼 시 + 읍·면·동 */
  region: string;
  area: Area;
  lat: number;
  lng: number;
  /** 표고(m): 바다 수면에서 정상까지 */
  elevation: number;
  /** 비고(m): 기슭에서 정상까지 — 실제로 오르는 높이 */
  relativeHeight: number;
  /** 왕복 탐방 시간(분) */
  minutes: number;
  difficulty: Difficulty;
  summary: string;
  description: string;
  imageUrl: string | null;
  parking: boolean;
  toilet: boolean;
  /** 휴식년(출입 금지) */
  restricted: boolean;
};

// ── 검색 (F3) ─────────────────────────────────────────────

/** 비교용으로 다듬기: 띄어쓰기와 "오름" 글자를 빼고 소문자로 */
export function normalize(text: string): string {
  return text.replace(/\s+/g, "").replace(/오름/g, "").toLowerCase();
}

const byKoreanName = (a: Oreum, b: Oreum) => a.name.localeCompare(b.name, "ko");

/**
 * 오름 이름이나 지역으로 찾기. 이름이 맞는 오름이 먼저, 그다음 지역이 맞는 오름(같으면 가나다순).
 * 검색어가 비면 빈 목록입니다. ("오름" 만 쓴 것도 빈 검색어로 봅니다)
 */
export function searchOreums(oreums: Oreum[], query: string): Oreum[] {
  const q = normalize(query);
  if (!q) return [];
  const byName = oreums.filter((o) => normalize(o.name).includes(q)).sort(byKoreanName);
  const byRegion = oreums
    .filter((o) => !byName.includes(o) && normalize(o.region).includes(q))
    .sort(byKoreanName);
  return [...byName, ...byRegion];
}

// ── 추천 (F4) ─────────────────────────────────────────────

export type Condition = 0 | 1 | 2; // 피곤 · 보통 · 가뿐
export type Fitness = 0 | 1 | 2; // 거의 안 움직임 · 가끔 · 자주
export type WalkLimit = 30 | 60 | "long"; // 30분 · 1시간 · 2시간 이상
export type AreaChoice = "any" | "제주시" | "서귀포시" | "동" | "서";

export type Answers = {
  condition: Condition;
  fitness: Fitness;
  walk: WalkLimit;
  area: AreaChoice;
};

export type Recommendation = { oreum: Oreum; reason: string };

/** 힘 점수 0~4 = 컨디션 + 체력 */
export function powerScore(answers: Pick<Answers, "condition" | "fitness">): number {
  return answers.condition + answers.fitness;
}

/** 힘 점수로 오를 수 있는 난이도들 */
export function allowedDifficulties(power: number): Difficulty[] {
  if (power <= 1) return ["easy"];
  if (power <= 3) return ["easy", "normal"];
  return ["easy", "normal", "hard"];
}

/** 힘 점수에 가장 알맞은 난이도 */
export function idealDifficulty(power: number): Difficulty {
  if (power <= 1) return "easy";
  if (power <= 3) return "normal";
  return "hard";
}

function matchesArea(oreum: Oreum, area: AreaChoice): boolean {
  if (area === "any") return true;
  if (area === "제주시" || area === "서귀포시") return oreum.region.startsWith(area);
  return oreum.area === area;
}

function walkMinutes(walk: WalkLimit): number {
  return walk === "long" ? Number.POSITIVE_INFINITY : walk;
}

/** 추천 이유 한 줄 */
export function recommendReason(oreum: Oreum, answers: Answers): string {
  const power = powerScore(answers);
  const lead =
    answers.condition === 0
      ? "오늘 조금 피곤하다고 하셔서"
      : power >= 4
        ? "오늘 컨디션도 체력도 좋으셔서"
        : "오늘 컨디션에 맞춰";
  const fit =
    oreum.difficulty === "easy"
      ? "부담 없이 오를 수 있는 곳"
      : oreum.difficulty === "normal"
        ? "적당히 땀 나는 곳"
        : "도전해 볼 만한 곳";
  return `${lead} ${fit}을 골랐어요. 왕복 약 ${oreum.minutes}분이에요.`;
}

/** 질문 답으로 오름 최대 3곳 추천. 휴식년 오름은 항상 뺍니다. */
export function recommendOreums(oreums: Oreum[], answers: Answers, limit = 3): Recommendation[] {
  const power = powerScore(answers);
  const allowed = allowedDifficulties(power);
  const ideal = DIFFICULTY_RANK[idealDifficulty(power)];
  const maxMinutes = walkMinutes(answers.walk);

  return oreums
    .filter(
      (o) =>
        !o.restricted &&
        allowed.includes(o.difficulty) &&
        o.minutes <= maxMinutes &&
        matchesArea(o, answers.area),
    )
    .sort(
      (a, b) =>
        Math.abs(DIFFICULTY_RANK[a.difficulty] - ideal) - Math.abs(DIFFICULTY_RANK[b.difficulty] - ideal) ||
        a.minutes - b.minutes ||
        byKoreanName(a, b),
    )
    .slice(0, limit)
    .map((oreum) => ({ oreum, reason: recommendReason(oreum, answers) }));
}
