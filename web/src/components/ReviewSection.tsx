"use client";

// 이 파일이 하는 일: 오름 상세 아래의 "리뷰" 칸 — 내 리뷰 쓰기 · 고치기 · 지우기와 모두의 리뷰 목록.
// 상태와 저장은 hooks/useReviews.ts. 로그인 전 · 완등 전 · 불러오는 중 · 없음 · 오류를 각각 보여 줍니다.
import { useRef, useState } from "react";
import { PencilLine, RotateCw, ShieldCheck } from "lucide-react";
import { useOnVisible } from "@/hooks/useOnVisible";
import type { ReviewsState } from "@/hooks/useReviews";
import { BRAND } from "@/lib/brand";
import { ReviewCard } from "./ReviewCard";
import { ReviewForm } from "./ReviewForm";
import { secondaryButton } from "./ui";

const text = BRAND.review;

type Props = {
  reviews: ReviewsState;
  loggedIn: boolean;
  summited: boolean;
  /** 관리자면 남의 리뷰마다 "관리자 삭제"를 붙입니다 (막는 것은 서버) */
  isAdmin?: boolean;
};

/** 관리자 삭제 칸: 누르면 그 카드 안에서 한 번 더 묻고 지웁니다 */
function AdminRemove({ reviewId, reviews }: { reviewId: number; reviews: ReviewsState }) {
  const [ask, setAsk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    const failed = await reviews.removeAsAdmin(reviewId);
    // 성공하면 카드째 목록에서 빠지므로 따로 닫지 않습니다
    setError(failed);
  }

  return (
    <div className="mt-3 border-t border-soil-200 pt-3">
      {ask ? (
        <div className="space-y-2">
          <p className="text-caption text-soil-800">{text.adminRemoveAsk}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setAsk(false)} disabled={reviews.busy} className={`${secondaryButton} h-10 flex-1 text-caption`}>
              {text.removeNo}
            </button>
            <button
              type="button"
              onClick={() => void remove()}
              disabled={reviews.busy}
              className="h-10 flex-1 rounded-pill bg-error font-display text-caption text-white hover:opacity-90 disabled:opacity-60"
            >
              {text.removeYes}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <button type="button" onClick={() => setAsk(true)} className="flex items-center gap-1 rounded-pill px-3 py-1 font-display text-caption text-error hover:bg-white">
            <ShieldCheck size={14} aria-hidden="true" />
            {text.adminRemove}
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 text-caption text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function ReviewSection({ reviews, loggedIn, summited, isAdmin = false }: Props) {
  const [editing, setEditing] = useState(false);
  const [askRemove, setAskRemove] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const { mine, list, status } = reviews;
  // 목록 맨 아래 표시가 보이면(맨 아래까지 내리면) 다음 30개를 받습니다
  const bottomRef = useRef<HTMLDivElement>(null);
  useOnVisible(bottomRef, status === "ready" && reviews.hasMore && !reviews.loadingMore && !reviews.moreError, reviews.loadMore, list.length);
  // 완등을 취소해 쓸 수 없게 되면 쓰던 칸은 접습니다
  const canWrite = loggedIn && summited;

  async function remove() {
    const failed = await reviews.remove();
    setActionError(failed);
    if (!failed) setAskRemove(false);
  }

  return (
    <section aria-labelledby="review-title" className="mt-6 border-t-2 border-dashed border-soil-200 pt-5">
      <h3 id="review-title" className="font-display text-card-title text-soil-900">
        {text.title} {status === "ready" && <span className="text-soil-600">{reviews.total}</span>}
      </h3>

      {/* 내 자리: 쓸 수 있는지에 따라 안내 · 쓰기 버튼 · 쓰기 칸 */}
      <div className="mt-3">
        {!loggedIn ? (
          <p className="text-caption text-soil-600">{text.needLogin}</p>
        ) : !summited ? (
          <p className="text-caption text-soil-600">{text.needSummit}</p>
        ) : status !== "ready" ? null : editing ? (
          <ReviewForm
            initial={mine}
            busy={reviews.busy}
            onCancel={() => setEditing(false)}
            onSave={async (draft) => {
              const failed = await reviews.save(draft);
              if (!failed) setEditing(false);
              return failed;
            }}
          />
        ) : (
          !mine && (
            <button type="button" onClick={() => setEditing(true)} className={`${secondaryButton} w-full`}>
              <PencilLine size={16} aria-hidden="true" />
              {text.write}
            </button>
          )
        )}
      </div>

      {/* 모두의 리뷰 (내 리뷰는 맨 위, 고치는 중이면 목록에서 잠깐 뺌) */}
      <div className="mt-3 space-y-3">
        {status === "loading" ? (
          <p aria-busy="true" className="animate-pulse rounded-card bg-soil-100 p-4 text-center text-caption text-soil-600">
            {text.loading}
          </p>
        ) : status === "error" ? (
          <div className="space-y-2 rounded-card bg-soil-100 p-4 text-center">
            <p role="alert" className="text-caption text-error">{reviews.error}</p>
            <button type="button" onClick={reviews.retry} className={`${secondaryButton} h-10 text-caption`}>
              <RotateCw size={14} aria-hidden="true" />
              {text.retry}
            </button>
          </div>
        ) : list.length === 0 ? (
          <p className="rounded-card bg-soil-100 p-4 text-center text-caption text-soil-600">{text.empty}</p>
        ) : (
          <>
            {mine && !(editing && canWrite) && (
              <ReviewCard review={mine} mine>
                {canWrite && (
                  <div className="mt-3 border-t border-green-200 pt-3">
                    {askRemove ? (
                      <div className="space-y-2">
                        <p className="text-caption text-soil-800">{text.removeAsk}</p>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setAskRemove(false)} disabled={reviews.busy} className={`${secondaryButton} h-10 flex-1 text-caption`}>
                            {text.removeNo}
                          </button>
                          <button
                            type="button"
                            onClick={() => void remove()}
                            disabled={reviews.busy}
                            className="h-10 flex-1 rounded-pill bg-error font-display text-caption text-white hover:opacity-90 disabled:opacity-60"
                          >
                            {text.removeYes}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditing(true)} className="rounded-pill px-3 py-1 font-display text-caption text-soil-800 hover:bg-white">
                          {text.edit}
                        </button>
                        <button type="button" onClick={() => setAskRemove(true)} className="rounded-pill px-3 py-1 font-display text-caption text-error hover:bg-white">
                          {text.remove}
                        </button>
                      </div>
                    )}
                    {actionError && (
                      <p role="alert" className="mt-2 text-caption text-error">
                        {actionError}
                      </p>
                    )}
                  </div>
                )}
              </ReviewCard>
            )}
            {list
              .filter((review) => review.id !== mine?.id)
              .map((review) => (
                <ReviewCard key={review.id} review={review}>
                  {isAdmin && <AdminRemove reviewId={review.id} reviews={reviews} />}
                </ReviewCard>
              ))}
            {/* 다음 묶음: 받는 중 · 실패하면 다시 받기 버튼 (보이면 받는 표시는 맨 아래 빈 칸) */}
            {reviews.loadingMore && (
              <p aria-busy="true" className="animate-pulse text-center text-caption text-soil-600">
                {text.loadingMore}
              </p>
            )}
            {reviews.moreError && (
              <div className="space-y-2 rounded-card bg-soil-100 p-4 text-center">
                <p role="alert" className="text-caption text-error">{reviews.moreError}</p>
                <button type="button" onClick={reviews.loadMore} className={`${secondaryButton} h-10 text-caption`}>
                  <RotateCw size={14} aria-hidden="true" />
                  {text.retry}
                </button>
              </div>
            )}
            {reviews.hasMore && <div ref={bottomRef} aria-hidden="true" className="h-1" />}
          </>
        )}
      </div>
    </section>
  );
}
