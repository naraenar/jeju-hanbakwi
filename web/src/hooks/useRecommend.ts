"use client";

// 추천 질문 단계와 답, 결과 (F4)
// 지금은 화면에서 규칙(lib/oreum.ts 의 recommendOreums)으로 고릅니다. 3단계에서 서버(/oreums/recommend)로 바꿉니다.
import { useState } from "react";
import { recommendOreums, type Answers, type Oreum, type Recommendation } from "@/lib/oreum";

export const QUESTION_COUNT = 4;

const EMPTY: Partial<Answers> = {};

export function useRecommend(all: Oreum[]) {
  const [open, setOpen] = useState(false);
  /** 0~3: 질문 번호, 4: 결과 */
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Answers>>(EMPTY);
  const [results, setResults] = useState<Recommendation[]>([]);

  function answer<K extends keyof Answers>(key: K, value: Answers[K]) {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    if (step < QUESTION_COUNT - 1) {
      setStep(step + 1);
    } else {
      setResults(recommendOreums(all, next as Answers));
      setStep(QUESTION_COUNT);
    }
  }

  return {
    open,
    step,
    answers,
    results,
    answer,
    start: () => {
      setAnswers(EMPTY);
      setResults([]);
      setStep(0);
      setOpen(true);
    },
    back: () => setStep((s) => Math.max(0, s - 1)),
    /** 걷는 시간 질문(3번)으로 돌아가기 — 결과가 없을 때 */
    retryWalk: () => setStep(2),
    close: () => setOpen(false),
  };
}
