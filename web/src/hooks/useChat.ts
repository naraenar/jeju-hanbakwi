"use client";

// 오름 챗봇 대화 상태: 대화 목록 · 보내는 중 · 오류. 서버(lib/api.ts postChat)만 부르고, 그리기는 components/ChatBot.tsx 가 합니다.
import { useState } from "react";
import { postChat } from "@/lib/api";
import { toRequest, type ChatTurn } from "@/lib/chat";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "error"; message: string; question: string };

export function useChat() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  /** 질문 보내기. 실패하면 질문은 대화에서 빼 두고, '다시 보내기'로 같은 질문을 다시 보냅니다 */
  async function send(question: string) {
    const text = question.trim();
    if (!text || status.kind === "sending") return;
    const history = turns;
    setTurns([...history, { role: "user", text }]);
    setStatus({ kind: "sending" });
    try {
      const answer = await postChat(toRequest(history, text));
      setTurns([...history, { role: "user", text }, { role: "model", text: answer.reply, oreums: answer.oreums, links: answer.links }]);
      setStatus({ kind: "idle" });
    } catch (e) {
      setTurns(history);
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "답을 받지 못했어요.", question: text });
    }
  }

  return {
    open,
    turns,
    status,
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
