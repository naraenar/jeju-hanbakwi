"use client";

// 이 파일이 하는 일: 마이페이지 "완등한 오름 관리" 탭 — 최근에 완등한 순으로 이름 · 지역 · 완등한 날, 그리고 완등 취소.
// 취소는 되돌릴 수 없고 그 오름의 내 리뷰 · 사진도 함께 지워지므로, 누르면 그 줄에서 한 번 더 묻습니다.
import { useState } from "react";
import { Flag } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { WithOreum } from "@/lib/my-lists";
import { summitDateText, type Summit } from "@/lib/summits";
import { secondaryButton } from "./ui";

const text = BRAND.summit;

type Props = {
  summits: WithOreum<Summit>[];
  /** 내 리뷰가 있는 오름 번호 (취소할 때 "리뷰도 지워져요"를 알리려고) */
  reviewed: Set<number>;
  busy: ReadonlySet<number>;
  onCancel: (oreumId: number) => Promise<string | null>;
};

export function MySummitList({ summits, reviewed, busy, onCancel }: Props) {
  if (summits.length === 0) return <p className="py-6 text-center text-body text-soil-600">{BRAND.myPage.summitsEmpty}</p>;
  return (
    <ul className="divide-y divide-soil-100">
      {summits.map((s) => (
        <SummitRow key={s.oreumId} summit={s} hasReview={reviewed.has(s.oreumId)} busy={busy.has(s.oreumId)} onCancel={onCancel} />
      ))}
    </ul>
  );
}

type RowProps = { summit: WithOreum<Summit>; hasReview: boolean; busy: boolean; onCancel: Props["onCancel"] };

function SummitRow({ summit, hasReview, busy, onCancel }: RowProps) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    const failed = await onCancel(summit.oreumId);
    // 성공하면 이 줄이 목록에서 사라집니다
    if (failed) setError(failed);
  }

  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        {/* 지도 깃발과 같은 붉은 깃발 */}
        <Flag size={18} strokeWidth={2.25} className="shrink-0 text-error" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-body text-soil-900">{summit.oreumName}</p>
          <p className="truncate text-caption text-soil-600">
            {[summit.region, summitDateText(summit.createdAt, true)].filter(Boolean).join(" · ")}
          </p>
        </div>
        {!asking && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAsking(true);
            }}
            className="shrink-0 rounded-pill px-3 py-1 font-display text-caption text-error hover:bg-soil-100"
          >
            {text.cancelYes}
          </button>
        )}
      </div>
      {asking && (
        <div role="alertdialog" aria-label={text.cancelAsk} className="mt-2 space-y-2 rounded-card bg-soil-100 p-3 text-center">
          <p className="font-display text-body text-soil-900">{text.cancelAsk}</p>
          {hasReview && <p className="text-caption text-soil-700">{text.cancelWithReview}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAsking(false)}
              disabled={busy}
              className={`${secondaryButton} h-10 flex-1 text-caption`}
            >
              {text.cancelNo}
            </button>
            <button
              type="button"
              onClick={() => void cancel()}
              disabled={busy}
              className="h-10 flex-1 rounded-pill bg-error font-display text-caption text-white hover:opacity-90 disabled:opacity-60"
            >
              {text.cancelYes}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-caption text-error">
              {error}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
