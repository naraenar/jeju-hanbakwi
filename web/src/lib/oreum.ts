// 오름 자료의 모양과, 검색·추천 규칙을 담은 순수 함수들. 화면 없이 테스트합니다(oreum.test.ts).
// docs/spec.md 의 F3(검색) · F4(추천) 규칙을 그대로 옮겼습니다. 오름 자료는 서버(lib/api.ts)에서 받습니다.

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
  /** 공공데이터 오름현황의 연번 (같은 이름의 오름이 있어 이름 대신 씁니다) */
  id: number;
  name: string;
  /** 행정시: 제주시 · 서귀포시 */
  city: string;
  /** "제주시 애월읍" 처럼 시 + 읍·면·동 */
  region: string;
  area: Area;
  /** 소재지 (지번 주소) */
  address: string;
  /** 위도·경도 — 어디에도 없으면 null 이고 지도에 그리지 않습니다 */
  lat: number | null;
  lng: number | null;
  /** 위치를 어디서 가져왔나 (docs/api.md). osm 이면 화면에 OpenStreetMap 출처를 보여 줍니다 */
  locationSource: LocationSource | null;
  /** 표고(m): 바다 수면에서 정상까지 */
  elevation: number;
  /** 비고(m): 기슭에서 정상까지 — 실제로 오르는 높이 */
  relativeHeight: number;
  /** 면적(㎡) */
  areaM2: number;
  /** 형태: 말굽형 · 원추형 · 원형 · 복합형 */
  shape: string;
  /** 난이도 · 왕복 거리(km) · 왕복 시간(분) — 서버가 비고·면적·표고로 계산한 어림값 */
  difficulty: Difficulty;
  trailKm: number;
  minutes: number;
  /** 한 줄 소개 (없으면 빈 글자) */
  summary: string;
  description: string;
  imageUrl: string | null;
  imageCredit: string | null;
  imageSourceUrl: string | null;
  /** 주차장 · 화장실 — 모르면 null */
  parking: boolean | null;
  toilet: boolean | null;
  /** 휴식년(출입 금지) */
  restricted: boolean;
};

export type LocationSource = "public" | "osm" | "manual";

/** 상세 화면에 적는 위치 출처. 공공데이터 위치는 따로 적지 않습니다(바닥글에 이미 있음) */
export function locationNote(source: LocationSource | null): string | null {
  if (source === "osm") return "지도 위치 © OpenStreetMap contributors";
  if (source === "manual") return "지도 위치는 대략의 위치예요";
  return null;
}

/** 지도에 그릴 수 있는(위경도가 있는) 오름 */
export type LocatedOreum = Oreum & { lat: number; lng: number };

export function hasLocation(oreum: Oreum): oreum is LocatedOreum {
  return oreum.lat !== null && oreum.lng !== null;
}

/** 난이도별 코스: 단계(쉬움→어려움) → 섬 안의 쪽 → 오름 (서버 GET /oreum-courses) */
export type CourseOreum = Pick<Oreum, "id" | "name" | "region" | "relativeHeight" | "trailKm" | "minutes"> & {
  hasLocation: boolean;
};
export type CourseLevel = {
  difficulty: Difficulty;
  label: string;
  guide: string;
  total: number;
  areas: { area: Area; oreums: CourseOreum[] }[];
};

/** 면적(㎡)을 읽기 쉽게: 1만㎡ 이상은 "80.0만㎡", 그보다 작으면 "8,000㎡" */
export function formatArea(areaM2: number): string {
  if (areaM2 >= 10000) return `${(areaM2 / 10000).toFixed(1)}만㎡`;
  return `${Math.round(areaM2).toLocaleString("ko-KR")}㎡`;
}

/** 지도 필터 버튼: 쉬움 · 보통 · 어려움 · 휴식년 (여러 개를 함께 고름). 지도 아이콘 색(난이도, 휴식년은 흙빛)과 같은 뜻 */
export type MapFilter = Difficulty | "restricted";
export const MAP_FILTERS: MapFilter[] = ["easy", "normal", "hard", "restricted"];
export const MAP_FILTER_LABEL: Record<MapFilter, string> = { ...DIFFICULTY_LABEL, restricted: "휴식년" };
/** 처음에는 휴식년(출입 금지)을 뺀 세 난이도를 모두 켜 둡니다 */
export const DEFAULT_MAP_FILTERS: ReadonlySet<MapFilter> = new Set<MapFilter>(["easy", "normal", "hard"]);

/** 이 오름이 켜 둔 필터에 맞는지. 휴식년 오름은 흙빛 아이콘이라 '휴식년'이 켜져 있을 때만 보입니다 */
export function matchesMapFilter(oreum: Pick<Oreum, "difficulty" | "restricted">, on: ReadonlySet<MapFilter>): boolean {
  return oreum.restricted ? on.has("restricted") : on.has(oreum.difficulty);
}

/** 필터 하나를 켜거나 끕니다 (새 묶음을 돌려줌) */
export function toggleMapFilter(on: ReadonlySet<MapFilter>, filter: MapFilter): Set<MapFilter> {
  const next = new Set(on);
  if (next.has(filter)) next.delete(filter);
  else next.add(filter);
  return next;
}

/** 오름 수 앞에 붙일 말: 처음 상태(세 난이도)이거나 하나도 안 켰으면 없음, 아니면 켠 것들 ("쉬움·보통 ") */
export function mapFilterPrefix(on: ReadonlySet<MapFilter>): string {
  if (on.size === 0) return "";
  const same = on.size === DEFAULT_MAP_FILTERS.size && [...DEFAULT_MAP_FILTERS].every((f) => on.has(f));
  if (same) return "";
  return `${MAP_FILTERS.filter((f) => on.has(f)).map((f) => MAP_FILTER_LABEL[f]).join("·")} `;
}

/** 편의 시설 글자: 있음 · 없음 · 정보 없음(공공데이터에 값이 없을 때) */
export function facilityText(value: boolean | null): string {
  if (value === null) return "정보 없음";
  return value ? "있음" : "없음";
}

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
