"use client";

// 난이도별 등산 코스: 쉬움 → 보통 → 어려움 단계를 고르면, 섬 안의 쪽마다 짧게 걸리는 오름부터 보여 줍니다.
// 난이도 · 거리 · 시간은 서버가 공공데이터(비고 · 면적 · 표고)로 계산한 어림값입니다. (docs/api.md /oreum-courses)
import { useState } from "react";
import { Clock, Footprints, MapPinOff } from "lucide-react";
import type { CourseLevel, Difficulty } from "@/lib/oreum";
import type { useOreumCourses } from "@/hooks/useOreumCourses";
import { LoadError } from "./LoadStates";
import { difficultyBg, difficultyText } from "./ui";

/** 쪽마다 처음에 보여 줄 오름 수 (나머지는 "더 보기") */
const FIRST_SHOWN = 8;

type Props = {
  courses: ReturnType<typeof useOreumCourses>;
  onOpen: (id: number) => void;
};

export function CourseSection({ courses, onOpen }: Props) {
  const { state, retry, level, setLevel } = courses;

  return (
    <section aria-labelledby="course-title" className="space-y-4">
      <div className="text-center">
        <h2 id="course-title" className="font-display text-title text-soil-900">난이도별 오름 코스</h2>
        <p className="text-caption text-soil-600">쉬운 단계부터 하나씩 올라가 보세요. 거리·시간은 높이와 넓이로 어림한 값이에요.</p>
      </div>

      {state.status === "loading" ? (
        <div aria-busy="true" aria-label="코스를 불러오는 중" className="felt h-48 animate-pulse rounded-card bg-white" />
      ) : state.status === "error" ? (
        <LoadError message={state.message} onRetry={retry} />
      ) : (
        <CourseLevels levels={state.data} level={level} setLevel={setLevel} onOpen={onOpen} />
      )}
    </section>
  );
}

type LevelsProps = {
  levels: CourseLevel[];
  level: Difficulty;
  setLevel: (d: Difficulty) => void;
  onOpen: (id: number) => void;
};

function CourseLevels({ levels, level, setLevel, onOpen }: LevelsProps) {
  const current = levels.find((l) => l.difficulty === level);
  // 쪽마다 "더 보기"를 눌렀는지 (단계를 바꾸면 처음으로)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  if (levels.every((l) => l.total === 0)) {
    return <p className="felt rounded-card bg-soil-100 p-8 text-center font-display text-card-title text-soil-800">아직 코스에 넣을 오름이 없어요</p>;
  }

  return (
    <div className="space-y-4">
      {/* 단계 고르기 */}
      <div role="tablist" aria-label="난이도 단계" className="flex justify-center gap-2">
        {levels.map((l, i) => (
          <button
            key={l.difficulty}
            type="button"
            role="tab"
            aria-selected={l.difficulty === level}
            onClick={() => {
              setLevel(l.difficulty);
              setExpanded({});
            }}
            // 고른 단계: 초록 바탕에 흰 글자 (흰 글자가 잘 읽히는 green-700), 나머지: 아래 코스 판과 같은 흰 바탕
            className={`inline-flex shrink-0 items-center rounded-pill px-4 py-2 font-display text-caption transition-colors ${
              l.difficulty === level ? "felt bg-green-700 text-white" : "felt bg-white text-soil-800 hover:bg-green-100"
            }`}
          >
            <span className="optical-center">
              {i + 1}단계 · {l.label} {l.total}곳
            </span>
          </button>
        ))}
      </div>

      {current && (
        <div role="tabpanel" className="felt stitch-soil space-y-5 rounded-card bg-white p-5 md:p-6">
          <p className="flex items-start gap-2 text-body text-soil-700">
            <span className={`mt-1 inline-block h-3 w-4 shrink-0 rounded-t-full ${difficultyBg[current.difficulty]}`} aria-hidden="true" />
            {current.guide}
          </p>

          {current.areas.map(({ area, oreums }) => {
            const key = `${current.difficulty}-${area}`;
            const open = expanded[key] ?? false;
            const shown = open ? oreums : oreums.slice(0, FIRST_SHOWN);
            return (
              <div key={key}>
                <h3 className="mb-2 font-display text-card-title text-soil-900">
                  {area === "중산간" ? "중산간 (한라산 자락)" : `${area}쪽`} <span className="text-caption text-soil-600">{oreums.length}곳</span>
                </h3>
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {shown.map((o) => (
                    <li key={o.id}>
                      <button
                        type="button"
                        onClick={() => onOpen(o.id)}
                        className="flex w-full items-center justify-between gap-2 rounded-[18px] bg-cream px-3 py-2 text-left transition-colors hover:bg-green-100"
                      >
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 truncate font-display text-body text-soil-900">
                            {o.name}
                            {!o.hasLocation && <MapPinOff size={13} strokeWidth={2.25} className="shrink-0 text-soil-500" aria-label="지도 위치 없음" />}
                          </span>
                          <span className="block truncate text-caption text-soil-600">{o.region}</span>
                        </span>
                        <span className="flex shrink-0 flex-col items-end text-caption tabular-nums text-soil-700">
                          <span className="flex items-center gap-1">
                            <Clock size={12} strokeWidth={2.25} aria-hidden="true" />
                            {o.minutes}분
                          </span>
                          <span className="flex items-center gap-1">
                            <Footprints size={12} strokeWidth={2.25} aria-hidden="true" />
                            {o.trailKm}km
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {oreums.length > FIRST_SHOWN && (
                  <button
                    type="button"
                    onClick={() => setExpanded({ ...expanded, [key]: !open })}
                    className={`mt-2 rounded-pill px-3 py-1 font-display text-caption ${difficultyBg[current.difficulty]} ${difficultyText[current.difficulty]}`}
                  >
                    {open ? "접기" : `${oreums.length - FIRST_SHOWN}곳 더 보기`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
