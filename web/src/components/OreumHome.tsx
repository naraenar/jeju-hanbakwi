"use client";

// 메인 화면 조립: 헤더 → 대표 메시지 → 지도(+상세) → 검색 → (추천 창)
// 어떤 오름이 선택됐는지, 검색 결과로 어떤 아이콘을 강조할지를 여기서 한 번에 들고 있습니다.
import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { Oreum } from "@/lib/oreum";
import { useOreumSearch } from "@/hooks/useOreumSearch";
import { useRecommend } from "@/hooks/useRecommend";
import { JejuMap } from "./JejuMap";
import { OreumDetail } from "./OreumDetail";
import { RecommendDialog } from "./RecommendDialog";
import { SearchSection } from "./SearchSection";
import { SiteHeader } from "./SiteHeader";
import { primaryButton } from "./ui";

type Props = {
  oreums: Oreum[];
  forceStatus?: "loading" | "error";
};

export function OreumHome({ oreums, forceStatus }: Props) {
  // 상세가 열린 오름들. 묶음 아이콘을 누르면 여러 개, 목록·추천에서 고르면 하나
  const [selected, setSelected] = useState<{ ids: string[]; reason?: string } | null>(null);
  const search = useOreumSearch(oreums);
  const rec = useRecommend(oreums);
  const mapRef = useRef<HTMLElement>(null);

  const selectedOreums = useMemo(
    () => (selected ? selected.ids.map((id) => oreums.find((o) => o.id === id)).filter((o): o is Oreum => !!o) : []),
    [selected, oreums],
  );
  const highlightIds = useMemo(() => new Set(search.results.map((o) => o.id)), [search.results]);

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

  /** 목록·추천에서 고르면 지도 쪽으로 올라가 상세를 엽니다 */
  function openFromList(oreum: Oreum, reason?: string) {
    rec.close();
    setSelected({ ids: [oreum.id], reason });
    mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-[1200px] space-y-8 px-4 pb-16 pt-8 md:px-6 md:pt-12">
        {/* 대표 메시지 */}
        <section className="flex flex-col items-center gap-3 text-center">
          <h1 className="font-display text-display-sm text-soil-900 md:text-display">{BRAND.greeting}</h1>
          <p className="max-w-[520px] text-body text-soil-700">{BRAND.description}</p>
          <button type="button" onClick={rec.start} className={primaryButton}>
            <Sparkles size={18} strokeWidth={2.25} aria-hidden="true" />
            {BRAND.recommend}
          </button>
        </section>

        {/* 지도 + 상세 (PC 에서는 상세가 지도 위 오른쪽에 겹쳐 뜹니다) */}
        <section ref={mapRef} aria-label="제주 오름 지도" className="relative scroll-mt-24">
          <JejuMap
            oreums={oreums}
            selectedIds={selected?.ids ?? []}
            highlightIds={highlightIds}
            // 같은 아이콘을 다시 누르면 닫힘
            onSelect={(ids) => setSelected(selected?.ids.join() === ids.join() ? null : { ids })}
          />
          <p className="mt-2 text-center text-caption text-soil-600 md:hidden">지도를 옆으로 밀어 보세요</p>
          {selectedOreums.length > 0 && (
            <OreumDetail
              key={selectedOreums.map((o) => o.id).join("+")}
              oreums={selectedOreums}
              reason={selected?.reason}
              onClose={() => setSelected(null)}
            />
          )}
        </section>

        <SearchSection search={search} onOpen={(o) => openFromList(o)} forceStatus={forceStatus} />
      </main>

      <RecommendDialog rec={rec} onOpen={openFromList} />
    </>
  );
}
