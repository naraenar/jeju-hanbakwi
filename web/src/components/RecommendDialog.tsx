// 오름 추천 질문 · 결과 창 (F4). 상태는 hooks/useRecommend 가 갖고, 여기서는 그리기만 합니다.
import { ChevronLeft, Clock, RotateCcw, Sparkles, X } from "lucide-react";
import type { Answers, Oreum } from "@/lib/oreum";
import { QUESTION_COUNT, type useRecommend } from "@/hooks/useRecommend";
import { DifficultyBadge } from "./DifficultyBadge";
import { OreumArt } from "./OreumArt";
import { OreumMark } from "./OreumLogo";
import { primaryButton, secondaryButton } from "./ui";

type Choice<K extends keyof Answers> = { label: string; value: Answers[K] };

const QUESTIONS = [
  {
    key: "condition",
    title: "오늘 컨디션은 어때요?",
    choices: [
      { label: "가뿐해요", value: 2 },
      { label: "보통이에요", value: 1 },
      { label: "조금 피곤해요", value: 0 },
    ] as Choice<"condition">[],
  },
  {
    key: "fitness",
    title: "평소 체력은요?",
    choices: [
      { label: "자주 걷거나 운동해요", value: 2 },
      { label: "가끔 걸어요", value: 1 },
      { label: "거의 안 움직여요", value: 0 },
    ] as Choice<"fitness">[],
  },
  {
    key: "walk",
    title: "얼마나 걸을 수 있어요?",
    choices: [
      { label: "30분 정도", value: 30 },
      { label: "1시간 정도", value: 60 },
      { label: "2시간도 괜찮아요", value: "long" },
    ] as Choice<"walk">[],
  },
  {
    key: "area",
    title: "어디 쪽이 좋아요?",
    choices: [
      { label: "상관없어요", value: "any" },
      { label: "제주시 쪽", value: "제주시" },
      { label: "서귀포 쪽", value: "서귀포시" },
      { label: "동쪽", value: "동" },
      { label: "서쪽", value: "서" },
    ] as Choice<"area">[],
  },
] as const;

type Props = {
  rec: ReturnType<typeof useRecommend>;
  onOpen: (oreum: Oreum, reason: string) => void;
};

export function RecommendDialog({ rec, onOpen }: Props) {
  if (!rec.open) return null;
  const done = rec.step >= QUESTION_COUNT;
  const question = QUESTIONS[Math.min(rec.step, QUESTION_COUNT - 1)];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-soil-900/40 p-3 sm:items-center sm:p-6">
      {/* 바깥 누르면 닫힘 */}
      <button type="button" aria-label="추천 닫기" onClick={rec.close} className="absolute inset-0 cursor-default" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recommend-title"
        className="felt-pop stitch-soil animate-slide-up relative max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-card bg-cream p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={rec.close}
          aria-label="닫기"
          className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-soil-700 hover:bg-soil-100"
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        {!done ? (
          <>
            {/* 진행 점 */}
            <div className="flex items-center gap-3">
              {rec.step > 0 && (
                <button type="button" onClick={rec.back} aria-label="이전 질문" className="flex size-9 items-center justify-center rounded-full text-soil-700 hover:bg-soil-100">
                  <ChevronLeft size={20} strokeWidth={2.5} />
                </button>
              )}
              <ol className="flex gap-2" aria-label={`질문 ${rec.step + 1} / ${QUESTION_COUNT}`}>
                {QUESTIONS.map((q, i) => (
                  <li key={q.key} className={`h-3 rounded-pill transition-all ${i === rec.step ? "w-8 bg-green-500" : i < rec.step ? "w-3 bg-green-400" : "w-3 bg-soil-300"}`} />
                ))}
              </ol>
            </div>

            <p className="mt-6 font-display text-caption text-green-700">질문 {rec.step + 1}</p>
            <h2 id="recommend-title" className="font-display text-title text-soil-900">
              {question.title}
            </h2>

            <div className="mt-5 flex flex-col gap-3">
              {question.choices.map((choice) => (
                <button
                  key={String(choice.value)}
                  type="button"
                  onClick={() => rec.answer(question.key, choice.value as never)}
                  aria-pressed={rec.answers[question.key] === choice.value}
                  className={`felt min-h-14 rounded-pill px-6 text-left font-display text-card-title transition-transform active:scale-[0.98] ${
                    rec.answers[question.key] === choice.value ? "stitch bg-green-500 text-soil-900" : "bg-white text-soil-800 hover:bg-green-100"
                  }`}
                >
                  {choice.label}
                </button>
              ))}
            </div>
          </>
        ) : rec.results.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <OreumMark size={72} />
            <h2 id="recommend-title" className="font-display text-title text-soil-900">
              조건에 꼭 맞는 오름이 없어요
            </h2>
            <p className="text-body text-soil-700">걷는 시간을 조금 늘려 볼까요?</p>
            <button type="button" onClick={rec.retryWalk} className={primaryButton}>
              걷는 시간 다시 고르기
            </button>
          </div>
        ) : (
          <>
            <p className="flex items-center gap-1.5 font-display text-caption text-green-700">
              <Sparkles size={16} strokeWidth={2.25} aria-hidden="true" />
              오늘의 추천
            </p>
            <h2 id="recommend-title" className="font-display text-display-sm text-soil-900">
              오늘은 {rec.results[0].oreum.name.replace(/오름$/, "")}오롬!
            </h2>

            <ol className="mt-5 space-y-3">
              {rec.results.map(({ oreum, reason }, i) => (
                <li key={oreum.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(oreum, reason)}
                    className="felt flex w-full gap-4 rounded-card bg-white p-3 text-left transition-transform hover:-translate-y-0.5 hover:bg-green-100"
                  >
                    <span className="relative shrink-0">
                      <OreumArt oreum={oreum} className="size-20 rounded-photo" />
                      <span className="felt stitch stitch-sm absolute -left-2 -top-2 flex size-8 items-center justify-center rounded-full bg-green-500 font-display text-body text-soil-900">
                        {i + 1}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-display text-card-title text-soil-900">{oreum.name}</span>
                        <DifficultyBadge oreum={oreum} />
                      </span>
                      <span className="flex items-center gap-1 text-caption text-soil-600">
                        {oreum.region} · <Clock size={12} strokeWidth={2.25} aria-hidden="true" /> {oreum.minutes}분
                      </span>
                      <span className="mt-1 block text-caption text-soil-700">{reason}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <button type="button" onClick={rec.start} className={`${secondaryButton} mt-6 w-full`}>
              <RotateCcw size={16} strokeWidth={2.25} aria-hidden="true" />
              다시 고르기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
