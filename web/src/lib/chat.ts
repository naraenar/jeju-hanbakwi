// 오름 챗봇의 순수 함수들 (chat.test.ts). 주소 · 응답 모양은 docs/api.md 의 POST /chat 과 같습니다.

export type ChatRole = "user" | "model";

/** 서버에 보내는 대화 한 줄 */
export type ChatMessage = { role: ChatRole; text: string };

export type ChatOreum = { id: number; name: string };
export type ChatLink = { title: string; url: string };

/** 서버의 답 */
export type ChatReply = { reply: string; oreums: ChatOreum[]; links: ChatLink[] };

/** 화면에 그리는 대화 한 줄 (챗봇 답에는 오름 카드 · 링크가 붙음) */
export type ChatTurn = ChatMessage & { oreums?: ChatOreum[]; links?: ChatLink[] };

/** 서버가 받는 한도 (docs/api.md): 12줄, 한 줄 500자 */
export const MAX_MESSAGES = 12;
export const MAX_TEXT = 500;

/**
 * 지난 대화 + 새 질문 → 서버에 보낼 대화.
 * 오래된 것부터 버려 12줄 안으로, 챗봇의 긴 답은 500자로 자릅니다(서버가 500자 넘는 줄을 받지 않음).
 * 맨 앞이 챗봇 말이면 빼서 늘 사용자 말로 시작합니다.
 */
export function toRequest(history: ChatTurn[], question: string): ChatMessage[] {
  const all: ChatMessage[] = [...history.map(({ role, text }) => ({ role, text })), { role: "user", text: question }];
  let recent = all.slice(-MAX_MESSAGES);
  while (recent.length > 1 && recent[0].role !== "user") recent = recent.slice(1);
  return recent.map((m) => ({ role: m.role, text: m.text.slice(0, MAX_TEXT) }));
}

/** 답 글을 보통 글 · 「오름 이름」 조각으로 나눕니다 (이름만 굵게 그리려고) */
export function replyParts(text: string): { text: string; oreum: boolean }[] {
  const parts: { text: string; oreum: boolean }[] = [];
  let last = 0;
  for (const m of text.matchAll(/「([^」]{1,30})」/g)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), oreum: false });
    parts.push({ text: m[1], oreum: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), oreum: false });
  return parts;
}
