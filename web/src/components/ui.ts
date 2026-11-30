// 여러 곳에서 반복해서 쓰는 Tailwind 클래스 묶음. 버튼·칩 모양을 바꾸려면 여기만 고치세요.

/** 칩(종류 고르기). 유리판 위에 올리므로 기본은 반투명 흰색, 선택하면 바다색으로 채워집니다. */
export function chip(selected: boolean) {
  return `inline-flex shrink-0 items-center rounded-pill border px-4 py-2 text-caption font-semibold transition-colors ${
    selected
      ? "border-blue-600 bg-blue-600 text-white"
      : "border-white/80 bg-white/55 text-stone-700 hover:bg-white/80 hover:text-blue-700"
  }`;
}

/** 주 버튼: 화면마다 하나만 */
export const primaryButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-button bg-blue-600 px-5 text-body font-semibold text-white transition-colors hover:bg-blue-700 active:bg-blue-800";

/** 보조 버튼 (밝은 유리판 위) */
export const secondaryButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-button border border-white/80 bg-white/60 px-4 text-caption font-semibold text-blue-700 transition-colors hover:bg-white/85";
