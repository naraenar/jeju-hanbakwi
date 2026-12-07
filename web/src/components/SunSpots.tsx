// 일출 · 일몰 명소 추천 (지도와 난이도별 코스 사이). docs/design.md 1-1
// 돌하르방이 펠트 말풍선으로 알려 줍니다. 지금 시각(lib/sun.ts spotPlanAt)으로 하늘이 바뀝니다:
//   해 뜬 뒤 ~ 해 지기 전: 남색 → 보라 → 분홍 노을 하늘 + 일몰 명소
//   해 진 뒤 ~ 해 뜨기 1시간 전: 남색(위 1/3, 달 · 별) → 아래로 갈수록 붉은 하늘 + 일출 명소
//   해 뜨기 1시간 전 ~ 해 뜰 때: 남색은 위 1/4 만, 붉은빛이 더 넓은 새벽 하늘 + 일출 명소
// 하늘은 매끈한 그라데이션 대신 물결 모양으로 오린 펠트 띠를 겹쳐 만들고(FeltSky), 띠 경계마다 흰 바느질을 넣습니다.
// 말풍선: 남은 시간 · 그 무렵 날씨 · 옷차림과 챙길 것(lib/sun-weather.ts). 흐리거나 비가 오면 회색 구름(+빗줄기)을 덮고
// 명소 대신 걷기 좋은 다른 오름 3곳과 오름 이야기를 보여 줍니다.
// 시각 · 날씨 · 오름은 밖(OreumHome: 서버 GET /sun-times + 지금 시각)에서 받아 그리기만 합니다.
import {
  BookOpen, Clock, Cloud, CloudRain, Coffee, Compass, Fan, GlassWater, Hourglass, Shirt, Sun, Sunrise, Sunset, Umbrella,
  type LucideIcon,
} from "lucide-react";
import { useId } from "react";
import { BRAND } from "@/lib/brand";
import type { Oreum } from "@/lib/oreum";
import { formatClock, formatRemaining, type SkyMood, type SpotPlan } from "@/lib/sun";
import { skyBands, type Band } from "@/lib/sun-sky";
import { canSeeSun, sunAdvice, WEATHER_LABEL, type SkyWeather, type SunAdvice } from "@/lib/sun-weather";
import { DifficultyBadge } from "./DifficultyBadge";
import { Dolharubang } from "./Dolharubang";

type CardOreum = Pick<Oreum, "id" | "name" | "region" | "difficulty" | "restricted" | "minutes">;

/** 해를 볼 수 있을 때의 명소 (facing: 해를 보는 쪽, 예 "동쪽 바다") */
export type SunSpot = { oreum: CardOreum; facing: string };
/** 흐리거나 비 올 때 권하는 다른 오름 (note: 권하는 까닭) */
export type AltOreum = { oreum: CardOreum; note: string };

type Props = {
  plan: SpotPlan;
  /** 해돋이 · 해넘이 시각 "07:21" */
  time: string;
  /** 해돋이 · 해넘이 무렵 날씨와 기온(℃) */
  weather: SkyWeather;
  tempC: number;
  /** 서버가 준 날씨 이름("대체로 맑음" 등). 없으면 맑음 · 흐림 · 비 */
  weatherLabel?: string;
  /** 맑을 때 보여 줄 명소 3곳 */
  spots: SunSpot[];
  /** 흐리거나 비 올 때 보여 줄 다른 오름 3곳과 오름 이야기 */
  alternatives: AltOreum[];
  tip: string;
  onOpen: (id: number) => void;
};

/** 하늘 바탕색 (펠트 띠 아래 깔리는 색, globals.css 토큰) */
const SKY_BG: Record<SkyMood, { clear: string; bad: string }> = {
  sunset: { clear: "bg-sky-navy", bad: "bg-cloudy-slate" },
  night: { clear: "bg-sky-navy", bad: "bg-sky-navy" },
  dawn: { clear: "bg-sky-navy", bad: "bg-sky-navy" },
};

/** 시각 칩 색 */
const CHIP: Record<SkyMood, string> = {
  sunset: "bg-twilight-purple text-white",
  night: "bg-sky-navy text-moon",
  dawn: "bg-sunrise-ember text-white",
};

const WEATHER_ICON: Record<SkyWeather, LucideIcon> = { clear: Sun, cloudy: Cloud, rain: CloudRain };
const CARRY_ICON: Record<SunAdvice["icon"], LucideIcon> = { drink: Coffee, water: GlassWater, fan: Fan, umbrella: Umbrella };

/** 작은 장면의 오름 언덕 색 = 난이도 색 (globals.css 토큰) */
const HILL_FILL = { easy: "fill-easy", normal: "fill-normal", hard: "fill-hard" } as const;
const hillOf = (o: CardOreum) => (o.restricted ? "fill-restricted" : HILL_FILL[o.difficulty]);

/** 밤 · 새벽 하늘의 별 자리 (카드 너비 %, 높이 px, 크기) */
const STARS: [number, number, number][] = [
  [6, 14, 5], [22, 34, 3.5], [38, 10, 4], [55, 26, 3], [68, 12, 4.5], [79, 40, 3], [90, 22, 4], [47, 46, 2.5], [14, 52, 3],
];

export function SunSpots({ plan, time, weather, tempC, weatherLabel, spots, alternatives, tip, onOpen }: Props) {
  const copy = BRAND.sunSpots[plan.kind];
  const clear = canSeeSun(weather);
  const advice = sunAdvice(plan.kind, tempC, weather);
  const EventIcon = plan.kind === "sunrise" ? Sunrise : Sunset;
  const WeatherIcon = WEATHER_ICON[weather];
  const CarryIcon = CARRY_ICON[advice.icon];
  // 돌하르방 뒤가 어두운 하늘인지 (흐린 낮만 밝은 회색)
  const dark = !(plan.sky === "sunset" && !clear);
  const headingId = `sun-spots-${useId().replace(/:/g, "")}`;

  return (
    <section
      aria-labelledby={headingId}
      className={`felt relative overflow-hidden rounded-card p-4 md:p-6 ${SKY_BG[plan.sky][clear ? "clear" : "bad"]}`}
    >
      <FeltSky bands={skyBands(plan.sky, clear)} />
      <SkyDecor sky={plan.sky} weather={weather} />

      {/* 돌하르방 + 말풍선
          휴대폰: 말풍선을 위에 넓게, 돌하르방은 그 아래 왼쪽 (꼬리가 아래로)
          sm 이상: 돌하르방 왼쪽, 말풍선 오른쪽 (꼬리가 왼쪽으로) */}
      <div className="relative flex flex-col-reverse items-start gap-1 sm:flex-row sm:items-end sm:gap-3">
        <Dolharubang waving talking onDark={dark} width={112} className="ml-4 h-auto w-[64px] shrink-0 sm:ml-0 sm:w-[88px] md:w-[112px]" />

        <div className="felt stitch-soil relative w-full min-w-0 rounded-card bg-white p-3.5 sm:mb-2 sm:w-auto sm:flex-1 md:max-w-[700px] md:p-5">
          {/* 말풍선 꼬리: 돌하르방 얼굴 쪽 (휴대폰은 아래, 넓은 화면은 왼쪽) */}
          <svg aria-hidden="true" viewBox="0 0 14 20" className="absolute -bottom-[14px] left-12 h-5 w-[14px] -rotate-90 sm:hidden">
            <path d="M14 0 L1 12 Q0 13 1.5 13.6 L14 20 Z" fill="#fff" />
          </svg>
          <svg aria-hidden="true" viewBox="0 0 14 20" className="absolute -left-[11px] bottom-10 hidden h-5 w-[14px] sm:block md:bottom-16">
            <path d="M14 0 L1 12 Q0 13 1.5 13.6 L14 20 Z" fill="#fff" />
          </svg>

          {/* 시각 칩 */}
          <p className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-caption ${CHIP[plan.sky]}`}>
            <EventIcon size={14} strokeWidth={2.25} aria-hidden="true" />
            <span className="optical-center">
              {plan.day} {copy.event} {formatClock(time)}
            </span>
          </p>

          {/* 남은 시간 (가장 크게) */}
          <h2 id={headingId} className="mt-1.5 text-card-title text-soil-900 md:text-title">
            <Hourglass size={18} strokeWidth={2.25} className="mr-1 inline-block align-[-3px] text-soil-600" aria-hidden="true" />
            {copy.event}까지 <span className="whitespace-nowrap text-green-800">{formatRemaining(plan.minutesLeft)}</span> 남았어요
          </h2>
          <p className="mt-0.5 text-body text-soil-700">
            {weather === "clear"
              ? copy.lead
              : `오늘 ${copy.event}${weather === "rain" ? " " : "는 "}${BRAND.sunSpots[weather]}.`}
          </p>

          {/* 그 무렵 날씨 · 옷차림 · 챙길 것 · 돌하르방의 한마디 */}
          <div className="mt-3 rounded-[18px] bg-cream p-3">
            <ul className="flex flex-wrap gap-1.5 text-caption text-soil-800">
              <li className="inline-flex items-center gap-1 rounded-pill bg-white px-2.5 py-1">
                <WeatherIcon size={14} strokeWidth={2.25} aria-hidden="true" />
                {copy.event} 무렵 {weatherLabel ?? WEATHER_LABEL[weather]} · {Math.round(tempC)}℃
              </li>
              <li className="inline-flex items-center gap-1 rounded-pill bg-white px-2.5 py-1">
                <Shirt size={14} strokeWidth={2.25} aria-hidden="true" />
                {advice.wear}
              </li>
              <li className="inline-flex items-center gap-1 rounded-pill bg-white px-2.5 py-1">
                <CarryIcon size={14} strokeWidth={2.25} aria-hidden="true" />
                {advice.carry}
              </li>
            </ul>
            <p className="mt-2 text-body text-soil-800">&ldquo;{advice.line}&rdquo;</p>
          </div>
        </div>
      </div>

      {clear ? (
        <>
          <h3 className="felt relative mt-4 inline-block rounded-pill bg-white/90 px-3 py-0.5 text-card-title text-soil-900">{copy.heading}</h3>
          <ul className="relative mt-2 grid gap-3 sm:grid-cols-3">
            {spots.map(({ oreum, facing }) => (
              <li key={oreum.id}>
                <SpotCard oreum={oreum} onOpen={onOpen} scene={<SpotScene kind={plan.kind} hill={hillOf(oreum)} />}>
                  <span className="inline-flex items-center gap-0.5">
                    <Compass size={12} strokeWidth={2.25} aria-hidden="true" />
                    {facing}
                  </span>
                </SpotCard>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <h3 className="felt relative mt-4 inline-block rounded-pill bg-white/90 px-3 py-0.5 text-card-title text-soil-900">{BRAND.sunSpots.altHeading}</h3>
          <ul className="relative mt-2 grid gap-3 sm:grid-cols-3">
            {alternatives.map(({ oreum, note }) => (
              <li key={oreum.id}>
                <SpotCard oreum={oreum} onOpen={onOpen} scene={<AltScene weather={weather} hill={hillOf(oreum)} />}>
                  <span>{note}</span>
                </SpotCard>
              </li>
            ))}
          </ul>
          {/* 오름 이야기 */}
          <p className="felt relative mt-3 flex items-start gap-2 rounded-[18px] bg-white/90 p-3 text-body text-soil-800">
            <BookOpen size={18} strokeWidth={2.25} className="mt-0.5 shrink-0 text-green-700" aria-hidden="true" />
            <span>
              <span className="text-caption text-green-800">{BRAND.sunSpots.tipTitle}</span>
              <br />
              {tip}
            </span>
          </p>
        </>
      )}
      {/* 카드 테두리 바느질 점선: 하늘 그림(FeltSky)에 가리지 않게 맨 위 층에 따로 그립니다 (지도 테두리와 같은 방식).
          어두운 하늘에는 흰 실, 밝은 회색 하늘(흐린 낮)에는 흙빛 실 */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 rounded-card ${plan.sky === "sunset" && !clear ? "stitch-soil" : "stitch"}`}
      />
    </section>
  );
}

/** 명소 · 다른 오름 카드 하나: 휴대폰은 장면이 왼쪽에 작게(가로), 넓은 화면은 위에 크게(세로). 카드 전체를 누르면 그 오름 상세가 열립니다 */
function SpotCard({ oreum, scene, onOpen, children }: { oreum: CardOreum; scene: React.ReactNode; onOpen: (id: number) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(oreum.id)}
      // 테두리: 오름 상세 팝업의 사진 · 묶음 카드와 같은 흙빛 바느질(stitch-soil)
      className="felt stitch-soil flex h-full w-full overflow-hidden rounded-[22px] bg-white text-left transition-transform hover:-translate-y-0.5 sm:flex-col"
    >
      <span className="block w-[38%] shrink-0 sm:w-full">{scene}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 p-3">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="optical-center min-w-0 truncate text-body text-soil-900">{oreum.name}</span>
          <DifficultyBadge oreum={oreum} />
        </span>
        <span className="truncate text-caption text-soil-600">{oreum.region}</span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption text-soil-700">
          {children}
          <span className="inline-flex items-center gap-0.5">
            <Clock size={12} strokeWidth={2.25} aria-hidden="true" />왕복 {oreum.minutes}분
          </span>
        </span>
      </span>
    </button>
  );
}

/** 카드 하늘의 장식: 노을 해 · 밤의 달과 별 · 새벽의 옅은 별과 수평선 빛, 흐리면 회색 구름, 비 오면 빗줄기 */
function SkyDecor({ sky, weather }: { sky: SkyMood; weather: SkyWeather }) {
  const clear = weather === "clear";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* 별: 맑은 밤은 또렷하게, 새벽은 옅게 */}
      {clear &&
        STARS.map(([x, y, r], i) => (
          <svg key={i} viewBox="-10 -10 20 20" className="absolute" style={{ left: `${x}%`, top: y, width: r * 2.4, height: r * 2.4, opacity: sky === "night" ? 0.9 : 0.45 }}>
            <path d="M0 -10 Q1.6 -1.6 10 0 Q1.6 1.6 0 10 Q-1.6 1.6 -10 0 Q-1.6 -1.6 0 -10 Z" className="fill-moon" />
          </svg>
        ))}

      {/* 초승달 (밤), 새벽엔 옅게 */}
      {clear && sky !== "sunset" && (
        <svg viewBox="0 0 60 60" className="absolute right-6 top-4 w-12 md:right-10 md:w-14" style={{ opacity: sky === "dawn" ? 0.5 : 1 }}>
          <circle cx="30" cy="30" r="22" className="fill-moon" />
          <circle cx="40" cy="24" r="19" className="fill-sky-navy" />
          <path d="M14 36 A18 18 0 0 0 40 50" fill="none" stroke="#fff" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.6" />
        </svg>
      )}

      {/* 새벽: 수평선 너머로 번지는 해 빛 (아직 해는 안 보임) */}
      {clear && sky === "dawn" && (
        <svg viewBox="0 0 200 40" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-16 w-full">
          <ellipse cx="150" cy="44" rx="70" ry="26" className="fill-sunrise-sun" opacity="0.35" />
          <ellipse cx="150" cy="44" rx="40" ry="16" className="fill-sunrise-sun" opacity="0.45" />
        </svg>
      )}

      {/* 흐림 · 비: 위쪽에 회색 펠트 구름 띠.
          비율을 지키며 꽉 채우면(slice) 넓은 화면에서 그림이 높이의 몇 배로 커져 구름 아랫부분이 잘린 띠처럼 보여서, 카드 너비 · 띠 높이에 맞춰 늘립니다 */}
      {!clear && (
        <svg viewBox="0 0 400 70" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-20 w-full md:h-24">
          <g className={sky === "sunset" ? "fill-cloud-grey" : "fill-stone"} opacity={sky === "sunset" ? 1 : 0.75}>
            <ellipse cx="40" cy="10" rx="70" ry="30" />
            <ellipse cx="140" cy="4" rx="60" ry="28" />
            <ellipse cx="240" cy="12" rx="75" ry="32" />
            <ellipse cx="350" cy="6" rx="70" ry="30" />
          </g>
          <path d="M-10 36 Q40 50 100 34 T220 38 T330 36 T420 34" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.7" vectorEffect="non-scaling-stroke" />
        </svg>
      )}

      {/* 비: 빗줄기 바느질 */}
      {weather === "rain" && (
        <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <g className="stroke-rain" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 9" opacity="0.7">
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} d={`M${12 + i * 25} ${30 + (i % 3) * 8} l-8 160`} />
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}

/** 명소 카드 위 작은 펠트 장면: 바다 위로 해가 뜨거나(햇살) 바다로 해가 지며 물에 비칩니다. 오른쪽에 오름 언덕 */
function SpotScene({ kind, hill }: { kind: "sunrise" | "sunset"; hill: string }) {
  const rise = kind === "sunrise";
  return (
    <svg aria-hidden="true" viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" className="block aspect-[160/84] h-full w-full">
      <rect width="160" height="84" className={rise ? "fill-sunrise-sky" : "fill-twilight-pink"} />
      {/* 해 (바다에 반쯤 잠김) + 햇살 */}
      <circle cx="54" cy="58" r={rise ? 15 : 17} className={rise ? "fill-sunrise-sun" : "fill-sunset-sun"} />
      {rise && (
        <g stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" opacity="0.9">
          <path d="M54 36 L54 28" />
          <path d="M38 42 L32 36" />
          <path d="M70 42 L76 36" />
        </g>
      )}
      {/* 바다 */}
      <rect y="58" width="160" height="26" className="fill-map-sea" />
      {!rise && (
        // 해넘이: 바다에 비친 노을 줄
        <g className="fill-sunset-sun" opacity="0.75">
          <rect x="40" y="62" width="28" height="3" rx="1.5" />
          <rect x="45" y="68" width="18" height="3" rx="1.5" />
          <rect x="49" y="74" width="10" height="3" rx="1.5" />
        </g>
      )}
      <path d="M8 72 q6 -4 12 0 t12 0" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 3" opacity="0.9" />
      {/* 오름 언덕 (난이도 색) + 흰 바느질 */}
      <path d="M84 84 C96 50 116 38 132 38 C150 38 164 56 172 84 Z" className={hill} />
      <path d="M94 80 C104 56 120 46 132 46 C146 46 158 60 164 80" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 4" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

/** 다른 오름 카드 위 작은 장면: 회색 하늘 아래 오름 언덕과 나무, 흐리면 구름 · 비 오면 빗줄기 */
function AltScene({ weather, hill }: { weather: SkyWeather; hill: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" className="block aspect-[160/84] h-full w-full">
      <rect width="160" height="84" className="fill-cloudy-sky" />
      {/* 구름 */}
      <g className="fill-cloud-grey">
        <ellipse cx="44" cy="20" rx="26" ry="11" />
        <ellipse cx="62" cy="14" rx="16" ry="10" />
        <ellipse cx="118" cy="24" rx="22" ry="9" />
      </g>
      {/* 빗줄기 */}
      {weather === "rain" && (
        <g className="stroke-rain" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 4">
          {[30, 44, 58, 72, 106, 120, 134].map((x) => (
            <path key={x} d={`M${x} 32 l-4 26`} />
          ))}
        </g>
      )}
      {/* 오름 언덕 + 바느질 + 작은 나무 (숲길) */}
      <path d="M-6 84 C14 52 40 40 66 40 C92 40 118 56 140 84 Z" className={hill} />
      <path d="M6 80 C22 56 44 48 66 48 C88 48 110 60 126 80" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 4" strokeLinecap="round" opacity="0.9" />
      <circle cx="140" cy="66" r="9" className="fill-green-700" />
      <rect x="139" y="72" width="2.4" height="10" className="fill-soil-600" />
      <circle cx="152" cy="70" r="7" className="fill-green-600" />
    </svg>
  );
}

/**
 * 펠트 하늘: 물결 모양으로 오린 천 띠를 위에서부터 겹칩니다. 띠마다 윗변에 밝은 테두리(천 두께),
 * 윗변을 따라 흰 바느질. 맨 위에는 흰 실 결(--felt-grain-light)을 덮습니다.
 * 하늘 위에는 어두운 색(흙빛 결 · 검은 그림자)을 쓰지 않습니다 — 진한 색 위에서 거뭇하게 섞여 보입니다.
 * 카드 높이에 맞춰 늘어나도록(preserveAspectRatio="none") 그리고, 바느질 굵기 · 간격은 그대로 둡니다(non-scaling-stroke).
 */
function FeltSky({ bands }: { bands: Band[] }) {
  // 띠 윗변 물결: 높이 y 에서 시작해 오른쪽으로 네 번 출렁입니다
  const edge = (y: number) => `M0 ${y} Q50 ${y - 2.2} 100 ${y} T200 ${y} T300 ${y} T400 ${y}`;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {bands.map(({ fill, top }, i) =>
          i === 0 ? (
            <rect key={i} width="400" height="100" className={fill} />
          ) : (
            <g key={i}>
              <path d={`${edge(top)} V100 H0 Z`} className={fill} />
              {/* 천 가장자리: 그림자(검은색) 대신 밝은 테두리로 두께를 냅니다 — 어두운 색을 쓰면 하늘이 거뭇해집니다 */}
              <path d={edge(top)} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.22" vectorEffect="non-scaling-stroke" />
              <path d={edge(top + 1.6)} fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="5 5" strokeLinecap="round" opacity="0.75" vectorEffect="non-scaling-stroke" />
            </g>
          ),
        )}
      </svg>
      {/* 펠트 결 한 겹 */}
      <div className="absolute inset-0" style={{ backgroundImage: "var(--felt-grain-light)" }} />
    </div>
  );
}
