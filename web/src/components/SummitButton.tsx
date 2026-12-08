"use client";

// 이 파일이 하는 일: 오름 상세 창의 "완등" 스탬프 버튼.
// 누르면 빨간 깃발 도장이 찍히고(완등), 한 번 더 누르면 취소됩니다. 상태와 저장은 hooks/useSummits.ts 가 합니다.
// 로그인 전에는 "로그인하고 완등 표시하기", 기록을 불러오는 중 · 실패도 각각 보여 줍니다.
// 완등을 취소하면 그 오름의 내 리뷰 · 사진도 지워지므로, 리뷰가 있거나 있을 수 있으면 먼저 묻습니다.
import { useState } from "react";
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
  /** 이 오름에 내 리뷰가 있는지. 모르면(undefined, 묶음 카드) 취소할 때 "있으면 지워져요"로 묻습니다 */
  hasReview?: boolean;
};

export function SummitButton({ oreumId, summits, onLogin, compact = false, hasReview }: Props) {
  // 길찾기 버튼(primaryButton)과 같은 크기 · 펠트 · 안쪽 점선 바느질로 맞춥니다
  const size = compact ? "h-11 text-body" : "h-13 text-card-title";
  const [asking, setAsking] = useState(false);

  if (!summits.loggedIn) {
    return (
      <button type="button" onClick={onLogin} className={`felt stitch-soil stitch-sm flex ${size} w-full items-center justify-center gap-2 rounded-pill bg-white font-display text-soil-800 transition-transform hover:bg-soil-100 active:scale-95`}>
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
  // 저장 실패 문구는 이 오름 것만 (다른 오름에서 실패한 문구가 따라오지 않게)
  const saveError = summits.saveErrorFor(oreumId);

  // 리뷰가 없다고 확실할 때(false)만 바로 취소, 있거나 모르면 먼저 묻기
  if (done && asking) {
    return (
      <div role="alertdialog" aria-label={text.cancelAsk} className="space-y-2 rounded-card bg-soil-100 p-3 text-center">
        <p className="font-display text-body text-soil-900">{text.cancelAsk}</p>
        <p className="text-caption text-soil-700">{hasReview ? text.cancelWithReview : text.cancelMaybeReview}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setAsking(false)} className={`${secondaryButton} h-10 flex-1 text-caption`}>
            {text.cancelNo}
          </button>
          <button
            type="button"
            onClick={() => {
              setAsking(false);
              summits.toggle(oreumId);
            }}
            className="h-10 flex-1 rounded-pill bg-error font-display text-caption text-white hover:opacity-90"
          >
            {text.cancelYes}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => (done && hasReview !== false ? setAsking(true) : summits.toggle(oreumId))}
        disabled={busy}
        aria-pressed={done}
        // 완등하면 빨간 깃발 도장(동백꽃 빨강, 흰 실), 아니면 흰 펠트(흙빛 실)의 빈 도장 칸
        className={`felt stitch-sm flex ${size} w-full items-center justify-center gap-2 rounded-pill font-display transition-transform active:scale-95 disabled:opacity-60 ${
          done ? "stitch bg-camellia text-white hover:bg-camellia-light" : "stitch-soil bg-white text-soil-800 hover:text-camellia"
        }`}
      >
        <Flag size={compact ? 16 : 18} strokeWidth={2.5} aria-hidden="true" className={done ? "fill-white" : ""} />
        {done ? text.done : text.mark}
      </button>
      {done && record && summitDateText(record.createdAt) && (
        <p className="text-center text-caption text-soil-600">{text.doneOn(summitDateText(record.createdAt, true))}</p>
      )}
      {saveError && (
        <p role="alert" className="text-center text-caption text-error">
          {saveError}
        </p>
      )}
    </div>
  );
}
