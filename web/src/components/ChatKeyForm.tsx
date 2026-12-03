"use client";

// 오늘 무료 질문(3번)을 다 쓰면 대화 창 아래 입력칸 대신 보이는 "본인 Gemini 키 넣기".
// 키 확인 · 저장은 hooks/useChat 의 saveKey 가 합니다. 여기서는 그리기만 합니다.
import { useState } from "react";
import { ExternalLink, KeyRound } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { MAX_KEY_LENGTH } from "@/lib/chat-quota";

export function ChatKeyForm({ onSave }: { onSave: (key: string) => boolean }) {
  const [key, setKey] = useState("");
  const [invalid, setInvalid] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setInvalid(!onSave(key));
      }}
      className="space-y-2 border-t-2 border-dashed border-soil-200 px-4 pb-3 pt-3"
    >
      <p className="font-display text-body text-soil-900">{BRAND.chat.keyTitle}</p>
      <p className="text-caption text-soil-700">{BRAND.chat.keyBody}</p>
      <a href={BRAND.chat.keyGetUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-caption text-soil-800 underline hover:text-green-800">
        <ExternalLink size={13} strokeWidth={2.25} aria-hidden="true" />
        {BRAND.chat.keyGet}
      </a>
      <div className="flex items-center gap-2">
        {/* 키는 남에게 보이지 않게 가려 둡니다. 비밀번호 관리자가 저장하라고 묻지 않도록 autoComplete 는 끕니다 */}
        <input
          type="password"
          value={key}
          onChange={(e) => {
            setKey(e.target.value);
            setInvalid(false);
          }}
          maxLength={MAX_KEY_LENGTH + 20}
          autoComplete="off"
          spellCheck={false}
          placeholder={BRAND.chat.keyPlaceholder}
          aria-label={BRAND.chat.keyPlaceholder}
          aria-invalid={invalid}
          className="h-11 min-w-0 flex-1 rounded-pill border-[3px] border-green-300 bg-white px-4 text-body text-soil-900 placeholder:text-soil-500 focus:border-green-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!key.trim()}
          className="felt flex h-11 shrink-0 items-center gap-1.5 rounded-pill bg-green-500 px-4 font-display text-caption text-soil-900 hover:bg-green-400 disabled:opacity-40"
        >
          <KeyRound size={16} strokeWidth={2.25} aria-hidden="true" />
          {BRAND.chat.keySave}
        </button>
      </div>
      {invalid && <p role="alert" className="text-caption text-error">{BRAND.chat.keyInvalid}</p>}
      <p className="text-[11px] text-soil-500">{BRAND.chat.keyNote}</p>
    </form>
  );
}
