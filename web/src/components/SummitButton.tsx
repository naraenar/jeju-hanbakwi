"use client";

// 이 파일이 하는 일: 오름 상세 창의 "완등" 스탬프 버튼.
// 누르면 빨간 깃발 도장이 찍히고(완등), 한 번 더 누르면 취소됩니다. 상태와 저장은 hooks/useSummits.ts 가 합니다.
// 로그인 전에는 "로그인하고 완등 표시하기", 기록을 불러오는 중 · 실패도 각각 보여 줍니다.
import { Flag, LogIn, RotateCw } from "lucide-react";
import type { SummitControl } from "@/hooks/useSummits";
import { BRAND } from "@/lib/brand";
import { summitDateText } from "@/lib/summits";
import { secondaryButton } from "./ui";

const text = BRAND.summit;

type Props = {
  oreumId: number;
  summits: SummitControl;
  onLogin: () => void;
  /** 묶음 카드처럼 좁은 곳: 버튼을 조금 작게 */
  compact?: boolean;
};

export function SummitButton({ oreumId, summits, onLogin, compact = false }: Props) {
  const size = compact ? "h-10 text-caption" : "h-11 text-body";

  if (!summits.loggedIn) {
    return (
      <button type="button" onClick={onLogin} className={`${secondaryButton} ${size} w-full`}>
        <LogIn size={16} aria-hidden="true" />
        {text.login}
      </button>
    );
  }

  if (summits.status === "loading") {
    return (
      <p aria-busy="true" className={`flex ${size} animate-pulse items-center justify-center rounded-pill bg-soil-100 text-soil-600`}>
        {text.loading}
      </p>
    );
  }

  if (summits.status === "error") {
    return (
      <div className="space-y-1 text-center">
        <p role="alert" className="text-caption text-error">{summits.error}</p>
        <button type="button" onClick={summits.retry} className={`${secondaryButton} ${size} w-full`}>
          <RotateCw size={16} aria-hidden="true" />
          {text.retry}
        </button>
      </div>
    );
  }

  const record = summits.byId.get(oreumId);
  const done = Boolean(record);
  const busy = summits.pending.has(oreumId);

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => summits.toggle(oreumId)}
        disabled={busy}
        aria-pressed={done}
        // 완등하면 빨간 깃발 도장(동백꽃 빨강), 아니면 점선 테두리의 빈 도장 칸
        className={`flex ${size} w-full items-center justify-center gap-2 rounded-pill border-2 font-display transition-colors disabled:opacity-60 ${
          done
            ? "felt border-camellia bg-camellia text-white hover:bg-camellia-light"
            : "border-dashed border-soil-400 bg-white text-soil-800 hover:border-camellia hover:text-camellia"
        }`}
      >
        <Flag size={compact ? 16 : 18} strokeWidth={2.5} aria-hidden="true" className={done ? "fill-white" : ""} />
        {done ? text.done : text.mark}
      </button>
      {done && record && <p className="text-center text-caption text-soil-600">{text.doneOn(summitDateText(record.createdAt))}</p>}
      {summits.error && (
        <p role="alert" className="text-center text-caption text-error">
          {summits.error}
        </p>
      )}
    </div>
  );
}
