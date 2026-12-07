"use client";

// 오름 하나의 리뷰 상태: 공개 목록 · 내 리뷰 · 쓰기/고치기 · 지우기. 서버는 lib/api.ts 로만 부릅니다.
// 완등을 취소하면 서버가 내 리뷰를 지우므로, summited 가 바뀔 때마다 다시 불러옵니다.
import { useCallback, useEffect, useState } from "react";
import { deleteReview, deleteReviewAsAdmin, fetchMyReview, fetchReviews, saveReview, type ReviewDraft } from "@/lib/api";
import type { Review } from "@/lib/reviews";

export type ReviewsState = {
  status: "loading" | "ready" | "error";
  /** 공개 목록 (최신순, 내 리뷰도 들어 있음) */
  list: Review[];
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
  const [loaded, setLoaded] = useState<{ key: string; list: Review[]; mine: Review | null } | null>(null);
  const [failed, setFailed] = useState<{ key: string; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([fetchReviews(oreumId), token && owner ? fetchMyReview(token, oreumId) : Promise.resolve(null)])
      .then(([list, mine]) => alive && setLoaded({ key, list, mine }))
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
            ? {
                key,
                mine: saved,
                list: d.list.some((r) => r.id === saved.id) ? d.list.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...d.list],
              }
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
      setLoaded((d) => (d && d.key === key ? { key, mine: null, list: d.mine ? d.list.filter((r) => r.id !== d.mine!.id) : d.list } : d));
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
          d && d.key === key ? { key, mine: d.mine?.id === reviewId ? null : d.mine, list: d.list.filter((r) => r.id !== reviewId) } : d,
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

  return {
    status: ready ? "ready" : error ? "error" : "loading",
    list: ready?.list ?? [],
    mine: ready?.mine ?? null,
    error,
    busy,
    save,
    remove,
    removeAsAdmin,
    retry,
  };
}
