"use client";

// 일출 · 일몰 명소 추천에 쓰는 두 가지: 서버의 해돋이 · 해넘이 시각과 날씨(GET /sun-times), 사용자의 지금 한국 시각.
// 지금 시각은 1분마다 다시 읽어 "남은 시간"이 줄어들고, 해가 지면 일출 쪽으로 저절로 바뀝니다.
import { useEffect, useState } from "react";
import { fetchSunTimes } from "@/lib/api";
import { seoulClock, sunNow, type SunDayTimes } from "@/lib/sun";
import { pickSpots } from "@/lib/sun-picks";
import { SUN_CASES, sunSpotsPreview } from "@/lib/sun-preview";
import { useLoad } from "./useOreums";

/** 지금 한국 시각 "HH:MM". 처음 값은 서버가 그린 값을 받아(화면이 열릴 때 서버와 브라우저 결과가 같게) 그 뒤로는 브라우저 시계 */
export function useSeoulClock(initial: string) {
  const [now, setNow] = useState(initial);
  useEffect(() => {
    const tick = () => setNow(seoulClock(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export function useSunTimes() {
  return useLoad<SunDayTimes[]>(fetchSunTimes);
}

/**
 * 일출 · 일몰 명소 카드에 넘길 값.
 * - previewId(?preview=spots-<경우>)가 있으면 그 예시 경우 (lib/sun-preview.ts)
 * - 아니면 서버의 시각 · 날씨 + 지금 한국 시각 (lib/sun.ts sunNow) + 추천 오름 (lib/sun-picks.ts)
 * status: loading(서버에서 받는 중) · ready(card 있음) · hidden(서버가 멈췄거나 자료가 없어 카드를 감춤)
 */
export function useSunSpots<T extends { name: string }>(oreums: T[], initialClock: string, previewId?: string) {
  const { state } = useSunTimes();
  const now = useSeoulClock(initialClock);
  const preview = SUN_CASES.find((c) => c.id === previewId);

  if (preview) {
    const view = sunSpotsPreview(oreums, preview.now, preview.weather);
    return { status: "ready" as const, card: { ...view, weather: preview.weather, tempC: preview.tempC, weatherLabel: undefined } };
  }
  if (state.status === "loading") return { status: "loading" as const, card: null };
  const today = state.status === "ready" ? sunNow(now, state.data) : null;
  if (!today) return { status: "hidden" as const, card: null };
  return {
    status: "ready" as const,
    card: {
      plan: today.plan,
      time: today.time,
      weather: today.weather.sky,
      tempC: today.weather.tempC,
      weatherLabel: today.weather.label,
      ...pickSpots(oreums, today.plan.kind, today.weather.sky),
    },
  };
}
