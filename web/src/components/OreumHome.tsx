"use client";

// 메인 화면 조립: 헤더 → 대표 메시지 → 지도(+상세) → 난이도별 코스 → 검색 → (추천 창)
// 오름 자료는 서버(hooks/useOreums → lib/api.ts)에서 받습니다. 받는 중 · 오류일 때도 화면은 그대로 서 있습니다.
// 어떤 오름이 선택됐는지, 검색 결과로 어떤 아이콘을 강조할지를 여기서 한 번에 들고 있습니다.
import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { hasLocation, type Oreum } from "@/lib/oreum";
import { useOreumCourses } from "@/hooks/useOreumCourses";
import { useOreums } from "@/hooks/useOreums";
import { useOreumSearch } from "@/hooks/useOreumSearch";
import { useRecommend } from "@/hooks/useRecommend";
import { CourseSection } from "./CourseSection";
import { JejuMap } from "./JejuMap";
import { LoadError, MapLoading } from "./LoadStates";
import { OreumDetail } from "./OreumDetail";
import { RecommendDialog } from "./RecommendDialog";
import { SearchSection } from "./SearchSection";
import { SiteHeader } from "./SiteHeader";
import { primaryButton } from "./ui";

type Props = {
  /** 화면 확인용: 주소 끝 ?preview=loading / error 로 그 모습을 억지로 보여 줍니다 */
  forceStatus?: "loading" | "error";
};

const NO_OREUMS: Oreum[] = [];

export function OreumHome({ forceStatus }: Props) {
  const { state, retry } = useOreums();
  const courses = useOreumCourses();
  const status = forceStatus ?? state.status;
  const oreums = state.status === "ready" ? state.data : NO_OREUMS;

  // 상세가 열린 오름들. 묶음 아이콘을 누르면 여러 개, 목록·추천·코스에서 고르면 하나
  const [selected, setSelected] = useState<{ ids: number[]; reason?: string } | null>(null);
  const search = useOreumSearch(oreums);
  const rec = useRecommend(oreums);
  const mapRef = useRef<HTMLElement>(null);

  const selectedOreums = useMemo(
    () => (selected ? selected.ids.map((id) => oreums.find((o) => o.id === id)).filter((o): o is Oreum => !!o) : []),
    [selected, oreums],
  );
  const highlightIds = useMemo(() => new Set(search.results.map((o) => o.id)), [search.results]);
  const locatedCount = useMemo(() => oreums.filter(hasLocation).length, [oreums]);

  // Esc 로 열린 것 닫기 (추천 창이 먼저)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (rec.open) rec.close();
      else setSelected(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rec]);

  /** 목록·추천·코스에서 고르면 지도 쪽으로 올라가 상세를 엽니다 (지도에 위치가 없는 오름도 상세는 열립니다) */
  function openById(id: number, reason?: string) {
    rec.close();
    setSelected({ ids: [id], reason });
    mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-[1200px] space-y-10 px-4 pb-16 pt-8 md:px-6 md:pt-12">
        {/* 대표 메시지 */}
        <section className="flex flex-col items-center gap-3 text-center">
          <h1 className="font-display text-display-sm text-soil-900 md:text-display">{BRAND.greeting}</h1>
          <p className="max-w-[520px] text-body text-soil-700">{BRAND.description}</p>
          <button type="button" onClick={rec.start} disabled={status !== "ready"} className={`${primaryButton} disabled:opacity-50`}>
            <Sparkles size={18} strokeWidth={2.25} aria-hidden="true" />
            {BRAND.recommend}
          </button>
        </section>

        {/* 지도 + 상세 (PC 에서는 상세가 지도 위 오른쪽에 겹쳐 뜹니다)
            상세 창의 위아래 기준이 지도 상자가 되도록, 지도 아래 안내 문구는 이 상자 밖에 둡니다 */}
        <section ref={mapRef} aria-label="제주 오름 지도" className="scroll-mt-24">
          <div className="relative">
            {status === "loading" ? (
              <MapLoading />
            ) : status === "error" ? (
              <LoadError message={state.status === "error" ? state.message : "오름을 불러오지 못했어요."} onRetry={retry} tall />
            ) : (
              <JejuMap
                oreums={oreums}
                selectedIds={selected?.ids ?? []}
                highlightIds={highlightIds}
                // 같은 아이콘을 다시 누르면 닫힘
                onSelect={(ids) => setSelected(selected?.ids.join() === ids.join() ? null : { ids })}
                // 지도의 빈 곳을 누르면 상세 닫기
                onBackgroundClick={() => setSelected(null)}
              />
            )}
            {selectedOreums.length > 0 && (
              <OreumDetail
                key={selectedOreums.map((o) => o.id).join("+")}
                oreums={selectedOreums}
                reason={selected?.reason}
                onClose={() => setSelected(null)}
              />
            )}
          </div>
          {status === "ready" && (
            <p className="mt-2 text-center text-caption text-soil-600">
              공공데이터 오름 {oreums.length}곳 중 지도에는 위치를 아는 {locatedCount}곳을 그렸어요. 나머지는 코스와 검색에서 볼 수 있어요.
              <span className="block">
                <span className="md:hidden">+ 버튼이나 두 손가락으로 확대하고, 끌어서 옮겨 보세요.</span>
                <span className="hidden md:inline">+ 버튼이나 Ctrl + 휠로 확대하고, 끌어서 옮겨 보세요. 확대하면 붙어 있던 오름이 하나씩 나뉘어요.</span>
              </span>
              {/* ODbL: 오름 위치 일부와 시·읍·면 경계가 OpenStreetMap 자료라 지도 가까이에 출처를 밝힙니다 */}
              <span className="block">
                지도 자료{" "}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline hover:text-soil-800">
                  © OpenStreetMap contributors
                </a>
              </span>
            </p>
          )}
        </section>

        <CourseSection courses={courses} onOpen={(id) => openById(id)} />

        <SearchSection
          search={search}
          onOpen={(o) => openById(o.id)}
          status={status}
          onRetry={retry}
        />
      </main>

      <RecommendDialog rec={rec} onOpen={(o, reason) => openById(o.id, reason)} />
    </>
  );
}
