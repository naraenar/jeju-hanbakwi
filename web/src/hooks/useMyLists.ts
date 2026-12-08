"use client";

// 마이페이지 목록 상태: 내 완등 · 내 리뷰 · 오름 목록(이름 찾기용)을 한꺼번에 불러오고,
// 완등 취소 · 리뷰 고치기 · 지우기를 한 뒤에는 다시 불러오지 않고 목록을 바로 고칩니다.
// 서버는 lib/api.ts 로만 부릅니다.
import { useCallback, useEffect, useState } from "react";
import { deleteReview, deleteSummit, fetchMyReviews, fetchOreums, fetchSummits, saveReview, type ReviewDraft } from "@/lib/api";
import { BRAND } from "@/lib/brand";
import { afterReviewRemove, afterReviewSave, afterSummitCancel, withOreumNames, type MyListsData } from "@/lib/my-lists";
import type { Review } from "@/lib/reviews";
import type { Summit } from "@/lib/summits";

export type MyLists = MyListsData<Summit, Review>;

export type MyListsState = {
  status: "loading" | "ready" | "error";
  data: MyLists | null;
  error: string | null;
  /** 서버에 보내는 중인 오름 번호들(그 줄 버튼을 막음). 여러 줄을 잇달아 눌러도 줄마다 따로 막고 풉니다 */
  busy: ReadonlySet<number>;
  retry: () => void;
  /** 아래 셋은 실패하면 화면에 보여 줄 문구, 성공하면 null */
  cancelSummit: (oreumId: number) => Promise<string | null>;
  saveReview: (oreumId: number, draft: ReviewDraft) => Promise<string | null>;
  removeReview: (oreumId: number) => Promise<string | null>;
};

const message = (e: unknown) => (e instanceof Error ? e.message : "알 수 없는 오류가 났어요.");

/**
 * owner: 누구의 목록인지(이메일). 토큰은 한 시간마다 바뀌므로 토큰이 아니라 사람이 바뀔 때만 다시 불러옵니다.
 */
export function useMyLists(token: string, owner: string): MyListsState {
  // 받은 값은 "누구 것인지"와 함께 둡니다. 사람이 바뀌면 옛 값을 쓰지 않습니다(불러오는 중으로 보임).
  const [loaded, setLoaded] = useState<{ owner: string; data: MyLists } | null>(null);
  const [failed, setFailed] = useState<{ owner: string; attempt: number; message: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    let alive = true;
    Promise.all([fetchSummits(token), fetchMyReviews(token), fetchOreums()])
      .then(([summits, reviews, oreums]) => {
        const fallback = BRAND.myPage.unknownOreum;
        const data = { summits: withOreumNames(summits, oreums, fallback), reviews: withOreumNames(reviews, oreums, fallback) };
        if (alive) setLoaded({ owner, data });
      })
      .catch((e: unknown) => alive && setFailed({ owner, attempt, message: message(e) }));
    return () => {
      alive = false;
    };
    // 토큰만 새로 바뀐 것(갱신)으로는 다시 부르지 않습니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner, attempt]);

  const data = loaded?.owner === owner ? loaded.data : null;
  // 다시 시도를 누르면 옛 오류는 보이지 않게(이번 시도의 오류만)
  const error = !data && failed?.owner === owner && failed.attempt === attempt ? failed.message : null;
  const status: MyListsState["status"] = data ? "ready" : error ? "error" : "loading";

  /** 서버 일 하나를 하고, 성공하면 목록을 고칩니다 */
  const run = useCallback(
    async (oreumId: number, work: () => Promise<(d: MyLists) => MyLists>) => {
      setBusy((b) => new Set(b).add(oreumId));
      try {
        const change = await work();
        setLoaded((l) => (l && l.owner === owner ? { owner, data: change(l.data) } : l));
        return null;
      } catch (e) {
        return message(e);
      } finally {
        setBusy((b) => {
          const next = new Set(b);
          next.delete(oreumId);
          return next;
        });
      }
    },
    [owner],
  );

  const cancelSummit = useCallback(
    (oreumId: number) =>
      run(oreumId, async () => {
        await deleteSummit(token, oreumId);
        return (d) => afterSummitCancel(d, oreumId);
      }),
    [run, token],
  );

  const saveMyReview = useCallback(
    (oreumId: number, draft: ReviewDraft) =>
      run(oreumId, async () => {
        const saved = await saveReview(token, oreumId, draft);
        return (d) => afterReviewSave(d, saved);
      }),
    [run, token],
  );

  const removeReview = useCallback(
    (oreumId: number) =>
      run(oreumId, async () => {
        await deleteReview(token, oreumId);
        return (d) => afterReviewRemove(d, oreumId);
      }),
    [run, token],
  );

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { status, data, error, busy, retry, cancelSummit, saveReview: saveMyReview, removeReview };
}
