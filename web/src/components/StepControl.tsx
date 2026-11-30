// 거리 단계 고르기: [−] ( 5분 | 10분 | 20분 | 30분 ) [+]
import { Minus, Plus } from "lucide-react";
import { STEPS, type Step } from "@/lib/coast";

type Props = {
  step: Step;
  onSelect: (step: Step) => void;
  onCloser: () => void;
  onFarther: () => void;
};

const roundButton =
  "flex size-9 shrink-0 items-center sm:size-10 justify-center rounded-pill border border-white/80 bg-white/55 text-blue-700 transition-colors hover:bg-white/85 disabled:cursor-not-allowed disabled:text-stone-400 disabled:hover:bg-white/55";

export function StepControl({ step, onSelect, onCloser, onFarther }: Props) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={onCloser}
        disabled={step === STEPS[0]}
        aria-label="더 가까이"
        title="더 가까이"
        className={roundButton}
      >
        <Minus size={18} aria-hidden="true" />
      </button>

      <div role="radiogroup" aria-label="차로 걸리는 시간" className="flex flex-1 rounded-pill border border-white/80 bg-white/55 p-1 md:flex-none">
        {STEPS.map((value) => {
          const selected = value === step;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(value)}
              className={`flex-1 whitespace-nowrap rounded-pill px-2.5 py-1.5 text-caption font-semibold tabular-nums transition-colors sm:px-4 ${
                selected ? "bg-blue-600 text-white" : "text-stone-700 hover:text-blue-700"
              }`}
            >
              {value}분
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onFarther}
        disabled={step === STEPS[STEPS.length - 1]}
        aria-label="더 멀리"
        title="더 멀리"
        className={roundButton}
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
