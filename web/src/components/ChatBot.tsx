"use client";

// 오름 챗봇 창: 오른쪽 아래 "돌하르방에게 묻기" 버튼 → 대화 창. 상태는 hooks/useChat 이 갖고, 여기서는 그리기만 합니다.
// 답의 「오름」은 굵게, DB 에 있는 오름은 카드 버튼(누르면 지도에서 상세), 링크는 답 아래에 따로 보여 줍니다.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, ExternalLink, RotateCcw, X } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { MAX_TEXT, replyParts, type ChatTurn } from "@/lib/chat";
import { useChat } from "@/hooks/useChat";
import { ChatKeyForm } from "./ChatKeyForm";
import { Dolharubang } from "./Dolharubang";
import { secondaryButton } from "./ui";
import { claimEscape } from "@/lib/escape";

type Props = {
  /** 답의 오름 카드를 누르면 (지도로 가서 상세 열기) */
  onOpen: (id: number) => void;
  /** 오름 상세가 열려 있으면 좁은 화면에서는 떠 있는 버튼을 숨깁니다 (아래에서 올라온 상세의 길찾기 버튼을 가려서) */
  detailOpen?: boolean;
};

export function ChatBot({ onOpen, detailOpen = false }: Props) {
  const chat = useChat();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const sending = chat.status.kind === "sending";

  // 열려 있으면 Esc 로 챗봇 창만 닫기 (뒤의 오름 상세는 그대로, lib/escape.ts)
  const { open, close } = chat;
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (claimEscape(event)) close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  // 새 말이 붙으면 맨 아래로
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [chat.turns.length, chat.status.kind]);

  function submit(text: string) {
    if (!text.trim() || sending) return;
    chat.send(text);
    setDraft("");
  }

  return (
    <>
      {!chat.open && (
        <button
          type="button"
          onClick={chat.toggle}
          // 넓은 화면에서는 지도 · 카드가 커서 휴대폰 크기 버튼이 묻혀, md 부터 돌하르방 · 글자 · 여백을 한 단계씩 키웁니다
          className={`${detailOpen ? "max-md:hidden" : ""} felt-pop fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-pill bg-white py-2 pl-2 pr-5 font-display text-body text-soil-900 transition-transform hover:bg-soil-100 active:scale-95 md:bottom-8 md:right-8 md:gap-3 md:py-2.5 md:pl-3 md:pr-7 md:text-title`}
        >
          <Dolharubang width={30} waving className="md:h-[55px] md:w-[42px]" />
          {BRAND.chat.open}
        </button>
      )}

      {chat.open && (
        <section
          role="dialog"
          aria-label={BRAND.chat.title}
          // 넓은 화면은 버튼과 같은 자리(오른쪽 아래 32px)에서, 조금 더 넓고 높게 엽니다
          className="felt-pop stitch-soil animate-slide-up fixed inset-x-2 bottom-2 z-50 flex h-[min(640px,calc(100dvh-16px))] flex-col rounded-card bg-cream md:inset-x-auto md:bottom-8 md:right-8 md:h-[min(760px,calc(100dvh-64px))] md:w-[480px]"
        >
          <header className="flex items-center gap-2 border-b-2 border-dashed border-soil-200 px-4 py-3">
            {/* 돌하르방 그림은 위가 비고 아래에 바닥 그림자가 있어 몸이 상자 가운데보다 2px 아래 → 2px 올리고,
                주아 글자는 0.065em 위로 떠 보여 optical-center 로 내려 둘의 가운데를 맞춥니다 */}
            <Dolharubang width={28} talking className="-translate-y-0.5" />
            <h2 className="flex-1 font-display text-card-title text-soil-900">
              <span className="optical-center">{BRAND.chat.title}</span>
            </h2>
            {chat.turns.length > 0 && (
              <button type="button" onClick={chat.reset} disabled={sending} className="rounded-pill px-3 py-1 text-caption text-soil-600 hover:bg-soil-100 disabled:opacity-50">
                새 대화
              </button>
            )}
            <button type="button" onClick={chat.close} aria-label="닫기" className="flex size-9 items-center justify-center rounded-full text-soil-700 hover:bg-soil-100">
              <X size={20} strokeWidth={2.5} />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            <Bubble role="model">{BRAND.chat.hello}</Bubble>
            {chat.turns.length === 0 && !chat.needsKey && (
              <div className="flex flex-wrap gap-2">
                {BRAND.chat.examples.map((q) => (
                  <button key={q} type="button" onClick={() => submit(q)} className="rounded-pill bg-green-100 px-3 py-1.5 text-left text-caption text-soil-800 hover:bg-green-200">
                    {q}
                  </button>
                ))}
              </div>
            )}

            {chat.turns.map((turn, i) => (
              <Turn key={i} turn={turn} onOpen={(id) => {
                onOpen(id);
                // 대화 창이 상세 창(PC 는 지도 오른쪽 위)을 가리므로 닫습니다. 대화는 그대로 남아 다시 열면 이어집니다
                chat.close();
              }} />
            ))}

            {sending && (
              <p aria-busy="true" className="w-fit animate-pulse rounded-card rounded-tl-md bg-white px-4 py-2.5 text-body text-soil-600 shadow-soft">
                {BRAND.chat.thinking}
              </p>
            )}
            {chat.status.kind === "error" && (
              <div role="alert" className="space-y-2 rounded-card bg-white p-4 shadow-soft">
                <p className="text-body text-error">{chat.status.message}</p>
                <button type="button" onClick={chat.retry} className={secondaryButton}>
                  <RotateCcw size={16} strokeWidth={2.25} aria-hidden="true" />
                  다시 보내기
                </button>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {chat.needsKey ? (
            <ChatKeyForm onSave={chat.saveKey} />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(draft);
              }}
              className="space-y-1 border-t-2 border-dashed border-soil-200 px-3 pb-3 pt-2"
            >
              <div className="flex items-center gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={MAX_TEXT}
                  placeholder={BRAND.chat.placeholder}
                  aria-label={BRAND.chat.placeholder}
                  className="h-11 min-w-0 flex-1 rounded-pill border-[3px] border-green-300 bg-white px-4 text-body text-soil-900 placeholder:text-soil-500 focus:border-green-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  aria-label="보내기"
                  className="felt flex size-11 shrink-0 items-center justify-center rounded-full bg-green-500 text-white hover:bg-green-400 disabled:opacity-40"
                >
                  <ArrowUp size={20} strokeWidth={2.5} />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 px-2 text-[11px] text-soil-500">
                {/* 서버 키로는 하루 3번 — 남은 횟수를 미리 알려 줍니다. 본인 키로 묻는 중이면 지울 수 있게 */}
                {chat.hasKey ? (
                  <>
                    <span className="text-green-800">{BRAND.chat.usingKey}</span>
                    <button type="button" onClick={chat.forgetKey} className="underline hover:text-soil-800">
                      {BRAND.chat.forgetKey}
                    </button>
                  </>
                ) : (
                  <span className="text-green-800">{BRAND.chat.remaining(chat.remaining)}</span>
                )}
                <span>· {BRAND.chat.note}</span>
              </div>
            </form>
          )}
        </section>
      )}
    </>
  );
}

function Bubble({ role, children }: { role: ChatTurn["role"]; children: ReactNode }) {
  return role === "user" ? (
    <p className="ml-auto w-fit max-w-[85%] whitespace-pre-line rounded-card rounded-tr-md bg-green-200 px-4 py-2.5 text-body text-soil-900">{children}</p>
  ) : (
    <div className="w-fit max-w-[92%] whitespace-pre-line rounded-card rounded-tl-md bg-white px-4 py-2.5 text-body text-soil-800 shadow-soft">{children}</div>
  );
}

function Turn({ turn, onOpen }: { turn: ChatTurn; onOpen: (id: number) => void }) {
  if (turn.role === "user") return <Bubble role="user">{turn.text}</Bubble>;
  return (
    <div className="space-y-2">
      <Bubble role="model">
        {replyParts(turn.text).map((part, i) =>
          part.oreum ? (
            <strong key={i} className="font-display font-normal text-green-800">{part.text}</strong>
          ) : (
            <span key={i}>{part.text}</span>
          ),
        )}
      </Bubble>
      {!!turn.oreums?.length && (
        <div className="flex flex-wrap gap-2">
          {turn.oreums.map((o) => (
            <button key={o.id} type="button" onClick={() => onOpen(o.id)} className="felt rounded-pill bg-green-500 px-3 py-1.5 font-display text-caption text-white hover:bg-green-400">
              {o.name} 지도에서 보기
            </button>
          ))}
        </div>
      )}
      {!!turn.links?.length && (
        <div className="rounded-card border-2 border-dashed border-soil-200 bg-white/60 px-4 py-3">
          <p className="mb-1 font-display text-caption text-soil-600">{BRAND.chat.links}</p>
          <ul className="space-y-1">
            {turn.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-caption text-soil-800 underline hover:text-green-800">
                  <ExternalLink size={13} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
                  {link.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
