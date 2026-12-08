"use client";

// 이 파일이 하는 일: 마이페이지 "리뷰 관리" 탭 — 최신순 리뷰 카드와 각 카드의 고치기 · 지우기.
// 다 내 것이라 쓴 사람 대신 오름 이름을 제목으로. 고치기는 오름 상세와 같은 쓰기 칸(ReviewForm)을 그 자리에 엽니다.
import { useState } from "react";
import type { ReviewDraft } from "@/lib/api";
import { BRAND } from "@/lib/brand";
import type { WithOreum } from "@/lib/my-lists";
import type { Review } from "@/lib/reviews";
import { ReviewCard } from "./ReviewCard";
import { ReviewForm } from "./ReviewForm";
import { secondaryButton } from "./ui";

const text = BRAND.review;

type Props = {
  reviews: WithOreum<Review>[];
  busy: ReadonlySet<number>;
  onSave: (oreumId: number, draft: ReviewDraft) => Promise<string | null>;
  onRemove: (oreumId: number) => Promise<string | null>;
};

export function MyReviewList({ reviews, busy, onSave, onRemove }: Props) {
  if (reviews.length === 0) return <p className="py-6 text-center text-body text-soil-600">{BRAND.myPage.reviewsEmpty}</p>;
  return (
    <ul className="space-y-3">
      {reviews.map((r) => (
        <li key={r.id}>
          <ReviewItem review={r} busy={busy.has(r.oreumId)} onSave={onSave} onRemove={onRemove} />
        </li>
      ))}
    </ul>
  );
}

type ItemProps = { review: WithOreum<Review>; busy: boolean } & Pick<Props, "onSave" | "onRemove">;

function ReviewItem({ review, busy, onSave, onRemove }: ItemProps) {
  const [editing, setEditing] = useState(false);
  const [askRemove, setAskRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    const failed = await onRemove(review.oreumId);
    // 성공하면 이 카드가 목록에서 사라집니다
    if (failed) setError(failed);
  }

  if (editing) {
    return (
      <div className="space-y-2">
        <p className="font-display text-body text-soil-900">{review.oreumName}</p>
        <ReviewForm
          initial={review}
          busy={busy}
          onCancel={() => setEditing(false)}
          onSave={async (draft) => {
            const failed = await onSave(review.oreumId, draft);
            if (!failed) setEditing(false);
            return failed;
          }}
        />
      </div>
    );
  }

  return (
    <ReviewCard review={review} heading={review.oreumName}>
      <div className="mt-3 border-t border-soil-200 pt-3">
        {askRemove ? (
          <div className="space-y-2">
            <p className="text-caption text-soil-800">{text.removeAsk}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAskRemove(false)}
                disabled={busy}
                className={`${secondaryButton} h-10 flex-1 text-caption`}
              >
                {text.removeNo}
              </button>
              <button
                type="button"
                onClick={() => void remove()}
                disabled={busy}
                className="h-10 flex-1 rounded-pill bg-error font-display text-caption text-white hover:opacity-90 disabled:opacity-60"
              >
                {text.removeYes}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-pill px-3 py-1 font-display text-caption text-soil-800 hover:bg-white"
            >
              {text.edit}
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setAskRemove(true);
              }}
              className="rounded-pill px-3 py-1 font-display text-caption text-error hover:bg-white"
            >
              {text.remove}
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-2 text-caption text-error">
            {error}
          </p>
        )}
      </div>
    </ReviewCard>
  );
}
