// 일출 · 일몰 명소 카드의 펠트 하늘 띠 고르기 (순수 함수, sun-sky.test.ts). 그리기는 components/SunSpots.tsx 의 FeltSky
import type { SkyMood } from "./sun";

/**
 * 하늘을 이루는 펠트 띠: 위에서부터 겹쳐 오린 천 조각. top 은 그 띠가 시작하는 높이(카드 높이의 %).
 * 남색은 맨 위 1/3 안에만 둡니다(어두운 색이 많으면 무거워 보여서).
 * - 일몰: 남색 → 보라 → 연보라 → 분홍 (아래로 갈수록 분홍)
 * - 일출: 남색 → 자줏빛 → 붉은색 → 붉은 주황 (아래로 갈수록 붉게). 새벽(해 뜨기 1시간 전부터)은 남색이 더 짧고 붉은빛이 더 넓습니다.
 * - 흐림 · 비: 해 쪽 색 대신 회색 띠. 흐린 낮(일몰)은 맑은 날처럼 네 겹 — 회청색 → 구름 회색 → 옅은 회색 → 흐린 하늘 (아래로 갈수록 밝게)
 */
export type Band = { fill: string; top: number };
export function skyBands(sky: SkyMood, clear: boolean): Band[] {
  const navy = { fill: "fill-sky-navy", top: 0 };
  if (sky === "sunset") {
    return clear
      ? [navy, { fill: "fill-twilight-purple", top: 30 }, { fill: "fill-twilight-mauve", top: 54 }, { fill: "fill-twilight-pink", top: 76 }]
      : [{ fill: "fill-cloudy-slate", top: 0 }, { fill: "fill-cloud-grey", top: 30 }, { fill: "fill-cloudy-mist", top: 54 }, { fill: "fill-cloudy-sky", top: 76 }];
  }
  const start = sky === "night" ? 33 : 25;
  if (!clear) return [navy, { fill: "fill-stone", top: start }, { fill: "fill-cloud-grey", top: start + 27 }];
  return sky === "night"
    ? [navy, { fill: "fill-sunrise-plum", top: 33 }, { fill: "fill-sunrise-red", top: 60 }, { fill: "fill-sunrise-ember", top: 82 }]
    : [navy, { fill: "fill-sunrise-plum", top: 25 }, { fill: "fill-sunrise-red", top: 45 }, { fill: "fill-sunrise-ember", top: 65 }];
}
