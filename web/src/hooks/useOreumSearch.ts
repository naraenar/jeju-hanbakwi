"use client";

// 검색바와 결과 목록의 상태 (F3)
// 지금은 테스트 데이터를 거르기만 합니다. 3단계에서 서버(/oreums/search)를 부르도록 바꿉니다.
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
