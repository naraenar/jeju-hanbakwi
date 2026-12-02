"use client";

// 일출 · 일몰 명소 추천의 모든 경우를 한 화면에 늘어놓는 디자인 확인 화면 (/preview/sun-spots)
// 하늘(노을 · 밤 · 새벽) × 날씨(맑음 · 흐림 · 비) + 더운 날. 시각 · 날씨는 예시 값(lib/sun-preview.ts), 오름은 서버의 실제 자료입니다.
// 카드를 누르면 그 경우 안에서 오름 상세가 열립니다.
import { useState } from "react";
import { useOreums } from "@/hooks/useOreums";
import { formatClock } from "@/lib/sun";
import { SUN_CASES, SUN_TIMES, sunSpotsPreview } from "@/lib/sun-preview";
import { LoadError } from "./LoadStates";
import { OreumDetail } from "./OreumDetail";
import { SiteHeader } from "./SiteHeader";
import { SunSpots } from "./SunSpots";

export function SunSpotsGallery() {
  const { state, retry } = useOreums();
  // 어느 경우에서 어떤 오름 상세를 열었는지
  const [open, setOpen] = useState<{ caseId: string; id: number } | null>(null);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] space-y-10 px-4 pb-16 pt-8 md:px-6">
        <header className="space-y-1">
          <h1 className="font-display text-display-sm text-soil-900">일출 · 일몰 명소 추천 — 모든 경우</h1>
          <p className="text-body text-soil-700">
            예시 해돋이 {formatClock(SUN_TIMES.sunrise)} · 해넘이 {formatClock(SUN_TIMES.sunset)} 기준입니다. 시각 · 날씨는 디자인 확인용 예시 값이고, 오름은 실제 자료예요.
          </p>
        </header>

        {state.status === "loading" ? (
          <div aria-busy="true" aria-label="오름을 불러오는 중" className="felt h-64 animate-pulse rounded-card bg-white" />
        ) : state.status === "error" ? (
          <LoadError message={state.message} onRetry={retry} />
        ) : (
          SUN_CASES.map((c, i) => {
            const view = sunSpotsPreview(state.data, c.now, c.weather);
            const opened = open?.caseId === c.id ? state.data.find((o) => o.id === open.id) : undefined;
            return (
              <section key={c.id} aria-label={c.title} className="space-y-2">
                <h2 className="flex flex-wrap items-baseline gap-x-2 font-display text-card-title text-soil-900">
                  <span>
                    {i + 1}. {c.title}
                  </span>
                  <span className="text-caption text-soil-600">
                    지금 {formatClock(c.now)} · {c.tempC}℃ · <a href={`/?preview=spots-${c.id}`} className="underline">첫 화면에서 보기</a>
                  </span>
                </h2>
                <div className="relative">
                  <SunSpots {...view} weather={c.weather} tempC={c.tempC} onOpen={(id) => setOpen({ caseId: c.id, id })} />
                  {opened && <OreumDetail oreums={[opened]} onClose={() => setOpen(null)} />}
                </div>
              </section>
            );
          })
        )}
      </main>
    </>
  );
}
