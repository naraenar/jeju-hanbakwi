// 챗봇 질문 횟수 제한의 순수 함수들 (chat-quota.test.ts). 저장은 hooks/useChat 이 브라우저에 합니다.
// 서버 키로는 하루(한국 날짜) 3번만 묻고, 다 쓰면 사용자 본인 Gemini 키로 묻습니다. (docs/api.md POST /chat)

export const FREE_PER_DAY = 3;
/** 서버가 받는 키 길이 한도 (docs/api.md) */
export const MAX_KEY_LENGTH = 100;

/** 기기에 적어 두는 사용량: 어느 날(한국 날짜) 몇 번 물었는지 */
export type ChatUsage = { date: string; count: number };

/** 지금 → 한국 날짜 "YYYY-MM-DD". 해외에서 열어도 제주 기준 하루로 셉니다 */
export function koreaDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now);
}

/** 오늘 남은 무료 질문 수. 다른 날의 기록이면 새 하루라 3번 */
export function remainingToday(usage: ChatUsage | null, today: string): number {
  const used = usage?.date === today ? usage.count : 0;
  return Math.max(0, FREE_PER_DAY - used);
}

/** 서버 키로 한 번 답을 받은 뒤의 사용량 */
export function addUse(usage: ChatUsage | null, today: string): ChatUsage {
  return { date: today, count: (usage?.date === today ? usage.count : 0) + 1 };
}

/** 저장된 글 → 사용량. 망가졌거나 없으면 null (처음 쓰는 것처럼) */
export function parseUsage(raw: string | null): ChatUsage | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ChatUsage>;
    return typeof value.date === "string" && typeof value.count === "number" ? { date: value.date, count: value.count } : null;
  } catch {
    return null;
  }
}

/** 입력한 키 다듬기: 앞뒤 빈칸을 지우고, 비었거나 · 중간에 빈칸이 있거나 · 너무 길면 null */
export function cleanKey(input: string): string | null {
  const key = input.trim();
  if (!key || /\s/.test(key) || key.length > MAX_KEY_LENGTH) return null;
  return key;
}
