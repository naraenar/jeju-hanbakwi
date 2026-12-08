"use client";

// 오름 하나의 리뷰 상태: 공개 목록 · 내 리뷰 · 쓰기/고치기 · 지우기. 서버는 lib/api.ts 로만 부릅니다.
// 완등을 취소하면 서버가 내 리뷰를 지우므로, summited 가 바뀔 때마다 다시 불러옵니다.
import { useCallback, useEffect, useRef, useState } from "react";
import { deleteReview, deleteReviewAsAdmin, fetchMyReview, fetchReviewPage, saveReview, type ReviewDraft } from "@/lib/api";
import { addReviewPage, hasMoreReviews, type Review } from "@/lib/reviews";

export type ReviewsState = {
  status: "loading" | "ready" | "error";
  /** 공개 목록 중 지금까지 받은 것 (최신순, 30개씩, 내 리뷰도 들어 있음) */
  list: Review[];
  /** 그 오름의 리뷰 전체 개수 (받은 개수가 아님 — 화면의 "리뷰 N") */
  total: number;
  /** 아직 받을 리뷰가 남았는지 */
  hasMore: boolean;
  /** 다음 묶음을 받는 중 */
  loadingMore: boolean;
  /** 다음 묶음을 받지 못했을 때 문구 (다시 누르면 loadMore) */
  moreError: string | null;
  /** 다음 30개 받기 (맨 아래까지 내렸을 때). 받는 중이거나 더 없으면 아무 일도 안 함 */
  loadMore: () => void;
  /** 내가 쓴 리뷰 (로그인 전 · 안 썼으면 null) */
  mine: Review | null;
  error: string | null;
  /** 저장 · 지우기 중이면 true (버튼을 막음) */
  busy: boolean;
  /** 저장. 실패하면 화면에 보여 줄 문구, 성공하면 null */
  save: (draft: ReviewDraft) => Promise<string | null>;
  remove: () => Promise<string | null>;
  /** 관리자: 번호로 아무 리뷰나 지우기. 실패하면 문구, 성공하면 null */
  removeAsAdmin: (reviewId: number) => Promise<string | null>;
  retry: () => void;
};

const message = (e: unknown) => (e instanceof Error ? e.message : "알 수 없는 오류가 났어요.");

/** owner: 누구로 로그인했는지(이메일). 토큰은 한 시간마다 바뀌므로 사람이 바뀔 때만 다시 부릅니다 */
export function useReviews(oreumId: number, token: string | null, owner: string | null, summited: boolean): ReviewsState {
  // 받은 값은 "어떤 상황에서 받은 것인지(key)"와 함께 둡니다. 상황이 바뀌면 옛 값을 쓰지 않습니다(불러오는 중으로 보임).
  const key = `${oreumId}|${owner ?? ""}|${summited}`;
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; list: Review[]; total: number; mine: Review | null } | null>(null);
  // 다음 묶음 받기 상태. 받는 중에 또 부르지 않게 ref 로도 막습니다(스크롤 알림이 연달아 올 수 있음)
  const [more, setMore] = useState<{ key: string; loading: boolean; error: string | null } | null>(null);
  const moreRunning = useRef(false);
  const [failed, setFailed] = useState<{ key: string; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([fetchReviewPage(oreumId), token && owner ? fetchMyReview(token, oreumId) : Promise.resolve(null)])
      .then(([page, mine]) => alive && setLoaded({ key, list: page.list, total: page.total, mine }))
      .catch((e: unknown) => alive && setFailed({ key, message: message(e) }));
    return () => {
      alive = false;
    };
    // 토큰만 새로 바뀐 것(갱신)으로는 다시 부르지 않습니다(key 에 사람 · 오름 · 완등이 들어 있음).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const ready = loaded?.key === key ? loaded : null;
  const error = !ready && failed?.key === key ? failed.message : null;

  const save = useCallback(
    async (draft: ReviewDraft) => {
      if (!token) return "로그인한 뒤에 쓸 수 있어요.";
      setBusy(true);
      try {
        const saved = await saveReview(token, oreumId, draft);
        // 다시 불러오지 않고 목록에 바로 반영 (고쳤으면 그 자리, 새로 썼으면 맨 앞)
        setLoaded((d) =>
          d && d.key === key
            ? d.list.some((r) => r.id === saved.id)
              ? { ...d, mine: saved, list: d.list.map((r) => (r.id === saved.id ? saved : r)) }
              : d.mine
                ? // 고친 내 리뷰가 아직 안 받은 묶음에 있음: 내 칸만 바꿈(목록에 넣으면 다음 묶음의 offset 이 어긋남)
                  { ...d, mine: saved }
                : // 새로 썼으면 맨 앞에 넣고 전체 개수도 하나 늘림 (서버에서도 맨 앞이라 offset 이 맞음)
                  { ...d, mine: saved, list: [saved, ...d.list], total: d.total + 1 }
            : d,
        );
        return null;
      } catch (e) {
        return message(e);
      } finally {
        setBusy(false);
      }
    },
    [token, oreumId, key],
  );

  const remove = useCallback(async () => {
    if (!token) return "로그인한 뒤에 지울 수 있어요.";
    setBusy(true);
    try {
      await deleteReview(token, oreumId);
      setLoaded((d) =>
        d && d.key === key
          ? { key, mine: null, list: d.mine ? d.list.filter((r) => r.id !== d.mine!.id) : d.list, total: d.mine ? Math.max(0, d.total - 1) : d.total }
          : d,
      );
      return null;
    } catch (e) {
      return message(e);
    } finally {
      setBusy(false);
    }
  }, [token, oreumId, key]);

  const removeAsAdmin = useCallback(
    async (reviewId: number) => {
      if (!token) return "로그인한 뒤에 지울 수 있어요.";
      setBusy(true);
      try {
        await deleteReviewAsAdmin(token, reviewId);
        setLoaded((d) =>
          d && d.key === key
            ? { key, mine: d.mine?.id === reviewId ? null : d.mine, list: d.list.filter((r) => r.id !== reviewId), total: Math.max(0, d.total - 1) }
            : d,
        );
        return null;
      } catch (e) {
        return message(e);
      } finally {
        setBusy(false);
      }
    },
    [token, key],
  );

  const retry = useCallback(() => {
    setFailed(null);
    setAttempt((n) => n + 1);
  }, []);

  // 다음 묶음: 받은 개수를 offset 으로 (내가 새로 쓴 리뷰도 서버 맨 앞에 있으므로 개수가 맞음)
  const loadMore = useCallback(() => {
    if (!ready || !hasMoreReviews(ready.list.length, ready.total) || moreRunning.current) return;
    moreRunning.current = true;
    setMore({ key, loading: true, error: null });
    fetchReviewPage(oreumId, ready.list.length)
      .then((page) => {
        setLoaded((d) => (d && d.key === key ? { ...d, ...addReviewPage(d.list, page.list, page.total) } : d));
        setMore(null);
      })
      .catch((e: unknown) => setMore({ key, loading: false, error: message(e) }))
      .finally(() => {
        moreRunning.current = false;
      });
  }, [ready, key, oreumId]);

  const moreNow = more?.key === key ? more : null;

  return {
    status: ready ? "ready" : error ? "error" : "loading",
    list: ready?.list ?? [],
    total: ready?.total ?? 0,
    hasMore: ready ? hasMoreReviews(ready.list.length, ready.total) : false,
    loadingMore: Boolean(moreNow?.loading),
    moreError: moreNow?.error ?? null,
    loadMore,
    mine: ready?.mine ?? null,
    error,
    busy,
    save,
    remove,
    removeAsAdmin,
    retry,
  };
}
