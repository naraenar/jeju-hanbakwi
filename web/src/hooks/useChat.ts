"use client";

// 오름 챗봇 대화 상태: 대화 목록 · 보내는 중 · 오류 · 오늘 남은 질문 · 본인 키.
// 서버(lib/api.ts postChat)만 부르고, 그리기는 components/ChatBot.tsx 가 합니다.
// 서버 키로는 하루 3번(lib/chat-quota.ts). 횟수와 본인 키는 이 브라우저에만 적어 둡니다(서버는 세지도 저장하지도 않음).
import { useState } from "react";
import { ChatKeyRejected, postChat } from "@/lib/api";
import { toRequest, type ChatTurn } from "@/lib/chat";
import { addUse, cleanKey, koreaDate, parseUsage, remainingToday, type ChatUsage } from "@/lib/chat-quota";

const USAGE_STORE = "oreum-chat-usage";
const KEY_STORE = "oreum-chat-gemini-key";

// 시크릿 창 · 저장 막힘이면 브라우저 저장소가 예외를 던집니다 — 그래도 챗봇은 돌아가야 합니다
function readStore(name: string): string | null {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}

function writeStore(name: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(name);
    else localStorage.setItem(name, value);
  } catch {
    // 저장하지 못해도 이번 화면에서는 기억합니다
  }
}

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "error"; message: string; question: string };

export function useChat() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // 챗봇은 오름 자료를 받은 뒤에야 그려져 서버에서 미리 그리는 HTML 에는 없으므로, 처음 값으로 바로 읽어도 됩니다
  const [usage, setUsage] = useState<ChatUsage | null>(() => parseUsage(readStore(USAGE_STORE)));
  const [apiKey, setApiKey] = useState<string | null>(() => readStore(KEY_STORE));

  const remaining = remainingToday(usage, koreaDate(new Date()));
  /** 오늘 무료 질문을 다 썼고 본인 키도 없음 → 화면은 입력 대신 키 입력을 보여 줍니다 */
  const needsKey = !apiKey && remaining === 0;

  function saveKey(input: string): boolean {
    const key = cleanKey(input);
    if (!key) return false;
    setApiKey(key);
    writeStore(KEY_STORE, key);
    return true;
  }

  function forgetKey() {
    setApiKey(null);
    writeStore(KEY_STORE, null);
  }

  /** 질문 보내기. 실패하면 질문은 대화에서 빼 두고, '다시 보내기'로 같은 질문을 다시 보냅니다 */
  async function send(question: string) {
    const text = question.trim();
    if (!text || status.kind === "sending" || needsKey) return;
    const history = turns;
    setTurns([...history, { role: "user", text }]);
    setStatus({ kind: "sending" });
    try {
      const answer = await postChat(toRequest(history, text), apiKey ?? undefined);
      setTurns([...history, { role: "user", text }, { role: "model", text: answer.reply, oreums: answer.oreums, links: answer.links }]);
      setStatus({ kind: "idle" });
      // 답을 받은 질문만 셉니다(오류는 세지 않음). 본인 키로 물은 것은 세지 않습니다
      if (!apiKey) {
        const next = addUse(usage, koreaDate(new Date()));
        setUsage(next);
        writeStore(USAGE_STORE, JSON.stringify(next));
      }
    } catch (e) {
      setTurns(history);
      // 거절된 키는 지워서 다시 넣게 합니다
      if (e instanceof ChatKeyRejected) forgetKey();
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "답을 받지 못했어요.", question: text });
    }
  }

  return {
    open,
    turns,
    status,
    remaining,
    needsKey,
    hasKey: !!apiKey,
    saveKey,
    forgetKey,
    send,
    retry: () => status.kind === "error" && send(status.question),
    toggle: () => setOpen((o) => !o),
    close: () => setOpen(false),
    reset: () => {
      setTurns([]);
      setStatus({ kind: "idle" });
    },
  };
}
