// 서버에서 받는 동안 · 받지 못했을 때 보여 주는 모습. 여러 곳에서 같은 모양으로 씁니다.
import { CircleExclamationPoint, RotateCcw } from "lucide-react";
import { secondaryButton } from "./ui";

/** 지도 자리를 지키는 "불러오는 중" 상자 (지도와 같은 비율이라 화면이 덜컹거리지 않습니다) */
export function MapLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="오름 지도를 불러오는 중"
      className="felt-overlay stitch-soil flex aspect-[1000/620] w-full animate-pulse items-center justify-center rounded-card bg-map-sea shadow-soft"
    >
      <p className="font-display text-card-title text-soil-800">오름을 불러오는 중…</p>
    </div>
  );
}

/** 불러오지 못했을 때: 이유 + 다시 시도 */
export function LoadError({ message, onRetry, tall = false }: { message: string; onRetry: () => void; tall?: boolean }) {
  return (
    <div
      role="alert"
      className={`felt flex flex-col items-center justify-center gap-3 rounded-card bg-white p-8 text-center ${tall ? "aspect-[1000/620] w-full" : ""}`}
    >
      <CircleExclamationPoint size={32} strokeWidth={2.25} className="text-error" aria-hidden="true" />
      <p className="font-display text-card-title text-soil-900">잠시 오름을 불러오지 못했어요</p>
      <p className="text-caption text-soil-600">{message}</p>
      <button type="button" onClick={onRetry} className={secondaryButton}>
        <RotateCcw size={16} strokeWidth={2.25} aria-hidden="true" />
        다시 시도
      </button>
    </div>
  );
}
