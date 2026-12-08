// 완등(오름에 올랐다는 스탬프)에 쓰는 순수 함수. 화면 없이 테스트하려고 따로 뺐습니다.
// 서버 주소 · 응답 모양은 docs/api.md 의 "완등".

/** 완등 한 줄: 어느 오름을 언제 올랐다고 표시했는지 */
export type Summit = { oreumId: number; createdAt: string };

/** 완등 목록에 한 줄 넣기(이미 있으면 처음 것 그대로). 최근 것이 맨 앞 */
export function withSummit(list: Summit[], summit: Summit): Summit[] {
  if (list.some((s) => s.oreumId === summit.oreumId)) return list;
  return [summit, ...list];
}

/** 완등 목록에서 한 줄 빼기 */
export function withoutSummit(list: Summit[], oreumId: number): Summit[] {
  return list.filter((s) => s.oreumId !== oreumId);
}

/**
 * 서버가 확인한 완등 여부. 화면은 누르자마자 바뀌지만(낙관적), 서버에 보내는 중(pending)이면 아직 누르기 전 값이 진짜입니다.
 * 리뷰를 다시 불러오는 때를 이 값으로 정합니다 — 완등 취소가 서버에서 리뷰를 지우기 전에 다시 불러오면 지운 리뷰가 남아 보여서.
 */
export function confirmedSummit(shown: ReadonlySet<number> | ReadonlyMap<number, unknown>, pending: ReadonlySet<number>, oreumId: number): boolean {
  const on = shown.has(oreumId);
  return pending.has(oreumId) ? !on : on;
}

/** 완등 저장이 실패한 오름과 문구 */
export type SaveError = { oreumId: number; message: string };

/** 그 오름의 저장 실패 문구만 (다른 오름의 실패는 null) */
export function saveErrorOf(error: SaveError | null, oreumId: number): string | null {
  return error && error.oreumId === oreumId ? error.message : null;
}

/** "12월 4일" — 한국 시각 기준(서버는 UTC 로 줍니다). 읽지 못하면 빈 글자 */
export function summitDateText(iso: string, withYear = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  if (!month || !day) return "";
  // 완등 날짜는 해가 바뀌어도 알 수 있게 연도까지 (리뷰 날짜는 짧게)
  return withYear && year ? `${year}년 ${month}월 ${day}일` : `${month}월 ${day}일`;
}
