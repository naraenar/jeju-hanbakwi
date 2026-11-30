"use client";

// 메인의 "차로 N분 안의 바다" 목록 상태: 거리 단계와 종류 칩.
// 지금은 테스트 데이터를 거르기만 합니다. 3단계에서 서버(/coast/nearby)를 부르도록 바꿉니다.
import { useMemo, useState } from "react";
import { DEFAULT_STEP, filterSpots, moveStep, type CoastSpot, type KindFilter, type Step } from "@/lib/coast";

export function useCoastFilter(allSpots: CoastSpot[]) {
  const [step, setStep] = useState<Step>(DEFAULT_STEP);
  const [kind, setKind] = useState<KindFilter>("전체");

  const spots = useMemo(() => filterSpots(allSpots, step, kind), [allSpots, step, kind]);

  return {
    step,
    kind,
    spots,
    setStep,
    setKind,
    closer: () => setStep((current) => moveStep(current, -1)),
    farther: () => setStep((current) => moveStep(current, 1)),
  };
}
