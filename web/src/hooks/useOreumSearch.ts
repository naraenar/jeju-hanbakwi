"use client";

// 검색바와 결과 목록의 상태 (F3)
// 서버에서 받은 오름 전체를 화면에서 거릅니다. (서버의 GET /oreums?q= 와 같은 규칙)
import { useState } from "react";
import { searchOreums, type Oreum } from "@/lib/oreum";

export function useOreumSearch(all: Oreum[]) {
  const [text, setText] = useState("");
  /** 마지막으로 검색한 말. null 이면 아직 검색 안 함 */
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [needsText, setNeedsText] = useState(false);

  const results = submitted === null ? [] : searchOreums(all, submitted);

  return {
    text,
    submitted,
    results,
    needsText,
    setText: (value: string) => {
      setText(value);
      setNeedsText(false);
    },
    submit: (value = text) => {
      if (!value.trim()) {
        setNeedsText(true);
        setSubmitted(null);
        return;
      }
      setText(value);
      setSubmitted(value.trim());
    },
    clear: () => {
      setText("");
      setSubmitted(null);
      setNeedsText(false);
    },
  };
}
