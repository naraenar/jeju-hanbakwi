// 해돋이 · 해넘이 안내에 쓰는 글자 만들기 (순수 함수, sun.test.ts)

export type SunEvent = "sunrise" | "sunset";

/** "07:21" → "오전 7:21", "17:24" → "오후 5:24", "12:05" → "오후 12:05" */
export function formatClock(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${hour}:${String(m).padStart(2, "0")}`;
}

/** 남은 분 → "48분", "1시간", "1시간 12분" */
export function formatRemaining(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest}분`;
  return rest === 0 ? `${h}시간` : `${h}시간 ${rest}분`;
}
