"use client";

// 메인 화면 조립: 헤더 → 대표 메시지 → 지도(+상세) → 일출 · 일몰 명소 추천 → 검색 → (추천 창)
// 오름 자료는 서버(hooks/useOreums → lib/api.ts)에서 받습니다. 받는 중 · 오류일 때도 화면은 그대로 서 있습니다.
// 어떤 오름이 선택됐는지, 검색 결과로 어떤 아이콘을 강조할지를 여기서 한 번에 들고 있습니다.
import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { Oreum } from "@/lib/oreum";
import type { SunEvent } from "@/lib/sun";
import { useOreums } from "@/hooks/useOreums";
import { useOreumSearch } from "@/hooks/useOreumSearch";
import { useRecommend } from "@/hooks/useRecommend";
import { useSummits } from "@/hooks/useSummits";
import { useSunSpots } from "@/hooks/useSunTimes";
import { useAuth } from "./AuthProvider";
import { ChatBot } from "./ChatBot";
import { JejuMap } from "./JejuMap";
import { LoadError, MapLoading } from "./LoadStates";
import { OreumDetail } from "./OreumDetail";
import { RecommendDialog } from "./RecommendDialog";
import { SearchSection } from "./SearchSection";
import { SiteHeader } from "./SiteHeader";
import { SunGuide } from "./SunGuide";
import { SunSpots } from "./SunSpots";
import { primaryButton } from "./ui";
import { claimEscape } from "@/lib/escape";

type Props = {
  /** 화면 확인용: 주소 끝 ?preview=loading / error 로 그 모습을 억지로 보여 줍니다 */
  forceStatus?: "loading" | "error";
  /** 화면 확인용: ?preview=sunrise / sunset 으로 해돋이 · 해넘이 안내 말풍선을 예시 값으로 보여 줍니다 */
  sunPreview?: SunEvent;
  /**
   * 화면 확인용 일출 · 일몰 명소 추천의 경우 이름(?preview=spots-night-rain 등, lib/sun-preview.ts 의 SUN_CASES).
   * 없으면 지금 한국 시각으로 고릅니다. 모든 경우를 한 번에 보려면 /preview/sun-spots
   */
  spotsPreview?: string;
  /** 지금 한국 시각 "HH:MM" */
  nowClock?: string;
};

const NO_OREUMS: Oreum[] = [];

/**
 * 해돋이 · 해넘이 안내의 디자인 확인용 예시 값 (실제 시각이 아님).
 * 다음 단계에서 서버가 오늘의 시각과 가까운 오름을 계산해 이 자리를 채웁니다.
 */
const SUN_PREVIEW: Record<SunEvent, { time: string; minutesLeft: number; oreumName: string }> = {
  sunrise: { time: "07:21", minutesLeft: 48, oreumName: "성산일출봉" },
  sunset: { time: "17:24", minutesLeft: 72, oreumName: "새별오름" },
};

export function OreumHome({ forceStatus, sunPreview, spotsPreview, nowClock = "12:00" }: Props) {
  const { state, retry } = useOreums();
  // 완등 스탬프: 로그인한 사람의 기록만 (서버 /me/summits)
  const auth = useAuth();
  const summits = useSummits(auth.token, auth.email);
  const status = forceStatus ?? state.status;
  const oreums = state.status === "ready" ? state.data : NO_OREUMS;

  // 상세가 열린 오름들. 묶음 아이콘을 누르면 여러 개, 목록·추천·코스에서 고르면 하나
  const [selected, setSelected] = useState<{ ids: number[]; reason?: string } | null>(null);
  const search = useOreumSearch(oreums);
  const rec = useRecommend(oreums);
  const mapRef = useRef<HTMLElement>(null);

  // 해돋이 · 해넘이 안내 (지금은 ?preview 로만, 예시 값 + 실제 오름 자료)
  const [sunClosed, setSunClosed] = useState(false);
  const sunSample = sunPreview ? SUN_PREVIEW[sunPreview] : null;
  const sunOreum = sunSample ? oreums.find((o) => o.name === sunSample.oreumName) : undefined;

  // 일출 · 일몰 명소 추천 (지도 아래): 서버의 오늘 · 내일 해돋이 · 해넘이 시각과 그 무렵 날씨(GET /sun-times)를
  // 사용자의 지금 한국 시각(1분마다 다시 읽음)으로 골라 보여 줍니다. ?preview=spots-<경우 이름> 이면 그 예시 경우.
  const sunSpots = useSunSpots(oreums, nowClock, spotsPreview);

  const selectedOreums = useMemo(
    () => (selected ? selected.ids.map((id) => oreums.find((o) => o.id === id)).filter((o): o is Oreum => !!o) : []),
    [selected, oreums],
  );
  const highlightIds = useMemo(() => new Set(search.results.map((o) => o.id)), [search.results]);

  // Esc 로 열린 것 닫기 (추천 창이 먼저). 위에 뜬 창(지도 카드 · 메뉴 · 챗봇 · 탈퇴 확인)이 먼저 닫았으면 지나갑니다
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!claimEscape(e)) return;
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

      <main className="mx-auto max-w-[1440px] space-y-10 px-4 pb-16 pt-8 md:px-6 md:pt-12">
        {/* 대표 메시지 */}
        <section className="flex flex-col items-center gap-3 text-center">
          <h1 className="font-display text-display-sm text-soil-900 md:text-display">{BRAND.greeting}</h1>
          <p className="max-w-[520px] text-body text-soil-700">{BRAND.description}</p>
          <button type="button" onClick={rec.start} disabled={status !== "ready"} className={`${primaryButton} disabled:opacity-50`}>
            <Sparkles size={18} strokeWidth={2.25} aria-hidden="true" />
            {BRAND.recommend}
          </button>
        </section>

        {/* 해돋이 · 해넘이 안내 말풍선 */}
        {sunPreview && sunSample && sunOreum && !sunClosed && (
          <SunGuide
            kind={sunPreview}
            time={sunSample.time}
            minutesLeft={sunSample.minutesLeft}
            oreum={sunOreum}
            onOpen={(id) => openById(id)}
            onClose={() => setSunClosed(true)}
          />
        )}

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
                summitIds={summits.byId}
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
                summits={auth.configured ? summits : undefined}
                onLogin={() => auth.signInWithGoogle("/")}
              />
            )}
          </div>
          {/* ODbL: 오름 위치 일부와 시·읍·면 경계가 OpenStreetMap 자료라 지도 상자 바로 아래 오른쪽에 출처를 밝힙니다 */}
          {status === "ready" && (
            <p className="pt-1 text-right text-caption text-soil-600">
              지도 자료{" "}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline hover:text-soil-900">
                © OpenStreetMap contributors
              </a>
            </p>
          )}
        </section>

        {/* 일출 · 일몰 명소 추천 (지도 아래). 오름 자료를 받은 뒤에 보여 줍니다.
            해돋이 · 해넘이 정보를 받는 중이면 자리만 잡아 두고, 날씨 서비스가 멈췄으면 카드를 감춥니다 */}
        {status === "ready" && oreums.length > 0 && sunSpots.status === "loading" && (
          <div aria-busy="true" aria-label="해돋이 · 해넘이 정보를 불러오는 중" className="felt h-64 animate-pulse rounded-card bg-white" />
        )}
        {status === "ready" && oreums.length > 0 && sunSpots.card && (
          <SunSpots {...sunSpots.card} onOpen={(id) => openById(id)} />
        )}


        <SearchSection
          search={search}
          onOpen={(o) => openById(o.id)}
          status={status}
          onRetry={retry}
        />
      </main>

      <RecommendDialog rec={rec} onOpen={(o, reason) => openById(o.id, reason)} />
      {/* 오름 챗봇: 오름 자료를 받은 뒤에 (답의 오름 카드를 눌러 상세를 열려면 오름 자료가 있어야 함) */}
      {status === "ready" && <ChatBot onOpen={(id) => openById(id)} detailOpen={selectedOreums.length > 0} />}
    </>
  );
}
