// 여러 곳에서 반복해서 쓰는 Tailwind 클래스 묶음. 버튼·칩 모양을 바꾸려면 여기만 고치세요.
import type { Difficulty } from "@/lib/oreum";

/** 주 버튼: 밝은 초록 펠트 + 흰 글자, 흰 실 바느질 (초록 바탕 버튼의 글자는 모두 흰색) */
export const primaryButton =
  "felt stitch stitch-sm inline-flex h-13 items-center justify-center gap-2 rounded-pill bg-green-500 px-6 font-display text-card-title text-white transition-transform hover:bg-green-400 active:scale-95";

/** 보조 버튼: 흰 펠트 + 흙빛 테두리 */
export const secondaryButton =
  "felt inline-flex h-11 items-center justify-center gap-2 rounded-pill border-2 border-soil-200 bg-white px-5 font-display text-body text-soil-800 transition-transform hover:bg-soil-100 active:scale-95";

/** 칩: 기본은 연두 펠트, 선택되면 초록 */
export function chip(selected: boolean) {
  return `inline-flex shrink-0 items-center rounded-pill px-4 py-2 font-display text-caption transition-colors ${
    selected ? "felt bg-green-500 text-white" : "bg-green-100 text-soil-800 hover:bg-green-200"
  }`;
}

/** 난이도 색 (지도 아이콘·뱃지 바탕) — 쉬움 연두 → 어려움 짙은 초록 */
export const difficultyBg: Record<Difficulty, string> = {
  easy: "bg-easy",
  normal: "bg-normal",
  hard: "bg-hard",
};

/** 난이도 바탕 위 글자색 — 짙은 초록(어려움) 위에는 흰 글자라야 읽힙니다 */
export const difficultyText: Record<Difficulty, string> = {
  easy: "text-soil-900",
  normal: "text-soil-900",
  hard: "text-white",
};
