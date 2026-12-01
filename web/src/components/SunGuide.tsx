// 해돋이 · 해넘이 안내: 감귤 모자 친구가 오름 언덕 앞에서 손을 흔들며 펠트 말풍선으로 말해 줍니다. (docs/design.md 1-1)
// 지금은 디자인 단계라 값(시간 · 남은 시간 · 오름)을 밖에서 받아 그리기만 합니다.
// 다음 단계에서 서버가 오늘의 해돋이 · 해넘이 시간과 가까운 오름을 계산해 넘겨 줍니다.
import { ChevronRight, Clock, Sunrise, Sunset, X } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { Oreum } from "@/lib/oreum";
import { formatClock, formatRemaining, type SunEvent } from "@/lib/sun";
import { DifficultyBadge } from "./DifficultyBadge";
import { TangerineFriend } from "./TangerineFriend";
import { difficultyBg } from "./ui";

type Props = {
  kind: SunEvent;
  /** 오늘 해돋이 · 해넘이 시각 "07:21" (한국 시간) */
  time: string;
  /** 지금부터 남은 분 */
  minutesLeft: number;
  /** 추천 오름 */
  oreum: Pick<Oreum, "id" | "name" | "region" | "difficulty" | "restricted" | "minutes">;
  onOpen: (id: number) => void;
  onClose: () => void;
};

/** 아침 · 저녁 하늘 색 (globals.css 토큰) */
const SKY: Record<SunEvent, { card: string; sun: string }> = {
  sunrise: { card: "bg-sunrise-sky", sun: "fill-sunrise-sun" },
  sunset: { card: "bg-sunset-sky", sun: "fill-sunset-sun" },
};

export function SunGuide({ kind, time, minutesLeft, oreum, onOpen, onClose }: Props) {
  const copy = BRAND.sunGuide[kind];
  const Icon = kind === "sunrise" ? Sunrise : Sunset;

  return (
    <section aria-label={`${copy.event} 안내`} className={`felt relative overflow-hidden rounded-card p-4 md:p-5 ${SKY[kind].card}`}>
      {/* 하늘의 작은 구름 두 조각 (장식) — 캐릭터 위쪽 하늘에 */}
      <svg aria-hidden="true" viewBox="0 0 120 40" className="pointer-events-none absolute left-3 top-3 w-24 opacity-90 md:left-5 md:w-28">
        <g fill="#fff">
          <ellipse cx="30" cy="22" rx="22" ry="9" />
          <ellipse cx="42" cy="15" rx="13" ry="10" />
          <ellipse cx="92" cy="26" rx="16" ry="7" />
          <ellipse cx="100" cy="20" rx="9" ry="7" />
        </g>
      </svg>

      {/* PC 의 넓은 카드: 오른쪽 아래에 멀리 있는 펠트 오름 언덕 두 개 (장식) */}
      <svg aria-hidden="true" viewBox="0 0 400 120" preserveAspectRatio="xMaxYMax meet" className="pointer-events-none absolute bottom-0 right-0 hidden h-28 w-[42%] md:block">
        <path d="M120 120 C160 62 210 44 252 44 C300 44 340 76 368 120 Z" className="fill-green-200" />
        <path d="M230 120 C268 78 304 64 336 64 C372 64 392 88 410 120 Z" className="fill-green-300" />
        <path d="M150 116 C184 72 220 56 252 56 C292 56 326 82 350 116" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" opacity="0.8" />
      </svg>

      {/* 휴대폰: 말풍선을 위에 넓게, 캐릭터는 그 아래 왼쪽 (꼬리가 아래로)
          sm 이상: 캐릭터 왼쪽, 말풍선 오른쪽 (꼬리가 왼쪽으로) */}
      <div className="relative flex flex-col-reverse items-stretch sm:flex-row sm:items-end sm:gap-3 md:gap-4">
        {/* 장면: 오름 언덕 뒤로 해가 뜨고(지고), 앞에서 감귤 모자 친구가 손을 흔듭니다 */}
        <div aria-hidden="true" className="relative -mt-1 h-[104px] w-[96px] shrink-0 sm:mt-0 sm:h-[132px] sm:w-[104px] md:h-[176px] md:w-[146px]">
          <svg viewBox="0 0 116 140" className="absolute inset-0 h-full w-full overflow-visible">
            {/* 해: 해돋이는 언덕 위로 높게, 해넘이는 언덕에 반쯤 걸쳐 크게 */}
            <g className={SKY[kind].sun}>
              <circle cx="80" cy={kind === "sunrise" ? 54 : 82} r={kind === "sunrise" ? 17 : 21} />
            </g>
            <circle cx="80" cy={kind === "sunrise" ? 54 : 82} r={kind === "sunrise" ? 12.5 : 16} fill="none" stroke="#fff" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.85" />
            {/* 오름 언덕 (펠트) + 흰 바느질 */}
            <path d="M-6 140 C6 98 36 78 64 78 C92 78 112 100 122 140 Z" className="fill-green-400" />
            <path d="M8 134 C18 104 42 88 64 88 C86 88 104 104 112 132" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 4" strokeLinecap="round" opacity="0.9" />
          </svg>
          <TangerineFriend waving talking className="absolute bottom-0 left-0 h-auto w-[56px] sm:w-[66px] md:w-[90px]" width={90} />
        </div>

        {/* 말풍선: 흰 펠트 + 흙빛 바느질. 캐릭터 얼굴 쪽으로 삼각형 꼬리 (휴대폰은 아래, 넓은 화면은 왼쪽) */}
        <div className="felt stitch-soil relative min-w-0 flex-1 rounded-card bg-white p-3.5 sm:mb-4 md:mb-8 md:max-w-[620px] md:p-5">
          <svg aria-hidden="true" viewBox="0 0 14 20" className="absolute -bottom-[14px] left-8 h-5 w-[14px] -rotate-90 sm:hidden">
            <path d="M14 0 L1 12 Q0 13 1.5 13.6 L14 20 Z" fill="#fff" />
          </svg>
          <svg aria-hidden="true" viewBox="0 0 14 20" className="absolute -left-[11px] bottom-10 hidden h-5 w-[14px] sm:block md:bottom-14">
            <path d="M14 0 L1 12 Q0 13 1.5 13.6 L14 20 Z" fill="#fff" />
          </svg>

          <button
            type="button"
            onClick={onClose}
            aria-label={`${copy.event} 안내 닫기`}
            className="absolute right-2.5 top-2.5 z-10 flex size-8 items-center justify-center rounded-full text-soil-600 hover:bg-soil-100 hover:text-soil-900"
          >
            <X size={16} strokeWidth={2.5} />
          </button>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pr-8">
            <span className="optical-center font-display text-card-title text-soil-900 md:text-title">{copy.title}</span>
            <span className="inline-flex items-center gap-1 rounded-pill bg-soil-100 px-2.5 py-0.5 font-display text-caption text-soil-800">
              <Icon size={14} strokeWidth={2.25} aria-hidden="true" />
              <span className="optical-center">
                오늘 {copy.event} {formatClock(time)}
              </span>
            </span>
          </p>
          <p className="mt-1.5 text-body text-soil-700">
            {copy.event}까지 <strong className="font-display text-soil-900">{formatRemaining(minutesLeft)}</strong> 남았어요. {copy.place}
          </p>

          {/* 추천 오름: 누르면 지도에서 그 오름 상세 */}
          <button
            type="button"
            onClick={() => onOpen(oreum.id)}
            className="mt-3 flex w-full items-center gap-3 rounded-[18px] bg-cream px-3 py-2.5 text-left transition-colors hover:bg-green-100"
          >
            <span aria-hidden="true" className={`h-4 w-6 shrink-0 rounded-t-full ${difficultyBg[oreum.difficulty]}`} />
            <span className="min-w-0 flex-1">
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="optical-center min-w-0 truncate font-display text-body text-soil-900">{oreum.name}</span>
                <DifficultyBadge oreum={oreum} />
              </span>
              <span className="mt-0.5 flex min-w-0 items-center gap-1 whitespace-nowrap text-caption text-soil-600">
                <span className="truncate">{oreum.region}</span>
                <span aria-hidden="true">·</span>
                <Clock size={12} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
                왕복 {oreum.minutes}분
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-0.5 font-display text-caption text-green-800">
              <span className="optical-center hidden sm:inline">지도에서 보기</span>
              <ChevronRight size={16} strokeWidth={2.5} aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
