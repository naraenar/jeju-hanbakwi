"use client";

// "차로 N분 안의 바다" 구역: 거리 단계 + 종류 칩 + 카드 목록(또는 상태 화면)
import { useCoastFilter } from "@/hooks/useCoastFilter";
import { nextStep, type CoastSpot } from "@/lib/coast";
import { KindChips } from "./KindChips";
import { SpotCard } from "./SpotCard";
import { EmptyState, ErrorState, SpotSkeletonGrid } from "./StatusViews";
import { StepControl } from "./StepControl";

type Props = {
  allSpots: CoastSpot[];
  /** 화면 확인용: 불러오는 중·오류 모습을 억지로 보여 줍니다. (주소 끝 ?preview=loading / error) */
  forceStatus?: "loading" | "error";
};

export function CoastSection({ allSpots, forceStatus }: Props) {
  const { step, kind, spots, setStep, setKind, closer, farther } = useCoastFilter(allSpots);
  const next = nextStep(step);

  return (
    <section aria-labelledby="coast-title" className="space-y-4">
      {/* 배경이 밝은 곳·어두운 곳 어디에 걸려도 글자가 읽히도록 제목과 조절 버튼을 유리판에 올립니다 */}
      <div className="glass space-y-4 rounded-card p-4 md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="coast-title" className="text-title font-bold text-stone-900">
              차로 <span className="text-blue-600">{step}분</span> 안의 바다
            </h2>
            <p className="text-caption text-stone-700">가까운 순 · 이동 시간은 어림값이에요</p>
          </div>
          <StepControl step={step} onSelect={setStep} onCloser={closer} onFarther={farther} />
        </div>

        <KindChips value={kind} onChange={setKind} />
      </div>

      {forceStatus === "loading" ? (
        <SpotSkeletonGrid />
      ) : forceStatus === "error" ? (
        <ErrorState />
      ) : spots.length === 0 ? (
        <EmptyState step={step} next={next} onWiden={() => next && setStep(next)} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spots.map((spot) => (
            <li key={spot.id}>
              <SpotCard spot={spot} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
