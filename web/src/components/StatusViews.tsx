// 목록의 세 가지 상태: 불러오는 중 · 결과 없음 · 오류
import { CircleExclamationPoint, RefreshCw } from "lucide-react";
import { primaryButton, secondaryButton } from "./ui";
import { WaveMark } from "./WaveMark";

/** 카드 자리에 회색 뼈대를 깔아 둡니다. */
export function SpotSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <ul aria-label="바다를 불러오는 중" aria-busy="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="glass animate-pulse overflow-hidden rounded-card">
          <div className="aspect-[4/3] bg-white/70" />
          <div className="space-y-2 p-4">
            <div className="h-5 w-12 rounded-pill bg-white/70" />
            <div className="h-5 w-2/3 rounded-pill bg-white/70" />
            <div className="h-4 w-1/2 rounded-pill bg-white/70" />
          </div>
        </li>
      ))}
    </ul>
  );
}

type EmptyProps = {
  step: number;
  /** 넓혀 볼 다음 단계. null 이면 이미 가장 멀리 본 것 */
  next: number | null;
  onWiden: () => void;
};

export function EmptyState({ step, next, onWiden }: EmptyProps) {
  return (
    <div className="stone-texture flex flex-col items-center gap-4 rounded-card border border-white/70 px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-pill bg-white text-blue-600 shadow-card">
        <WaveMark width={30} />
      </span>
      <p className="text-card-title font-bold text-stone-900">
        {next ? `차로 ${step}분 안에는 바다가 없어요` : "가까운 바다를 찾지 못했어요"}
      </p>
      {next && (
        <button type="button" onClick={onWiden} className={primaryButton}>
          {next}분까지 넓혀 보기
        </button>
      )}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 glass rounded-card px-6 py-12 text-center">
      <CircleExclamationPoint size={32} className="text-error" aria-hidden="true" />
      <p className="text-card-title font-bold text-stone-900">잠시 바다를 불러오지 못했어요</p>
      <button type="button" onClick={onRetry} className={secondaryButton}>
        <RefreshCw size={14} aria-hidden="true" />
        다시 시도
      </button>
    </div>
  );
}
