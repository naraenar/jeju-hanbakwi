"use client";

// 내 완등 기록 상태: 불러오기 · 표시 · 취소. 서버(/me/summits)는 lib/api.ts 로만 부릅니다.
// 누르면 화면을 먼저 바꾸고(기다리지 않게) 서버가 실패하면 되돌립니다.
import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteSummit, fetchSummits, putSummit } from "@/lib/api";
import { saveErrorOf, withSummit, withoutSummit, type SaveError, type Summit } from "@/lib/summits";

export type SummitControl = {
  /** 로그인했는지 (안 했으면 버튼이 "로그인하고 표시하기"가 됩니다) */
  loggedIn: boolean;
  status: "idle" | "loading" | "ready" | "error";
  /** 완등한 오름 번호 → 기록 (지도 깃발 · 상세 버튼이 씀) */
  byId: Map<number, Summit>;
  /** 서버에 보내는 중인 오름 번호(버튼을 잠깐 막음) */
  pending: Set<number>;
  /** 불러오기가 실패했을 때 문구 */
  error: string | null;
  /** 이 오름의 완등 저장이 실패했을 때 문구. 다른 오름 상세에는 보이지 않게 오름마다 따로 */
  saveErrorFor: (oreumId: number) => string | null;
  toggle: (oreumId: number) => void;
  retry: () => void;
};

const message = (e: unknown) => (e instanceof Error ? e.message : "알 수 없는 오류가 났어요.");

/**
 * owner: 누구의 기록인지(이메일). 토큰은 한 시간마다 새로 바뀌므로 토큰이 아니라 사람이 바뀔 때만 다시 불러옵니다.
 */
export function useSummits(token: string | null, owner: string | null): SummitControl {
  // 받은 기록은 "누구 것인지"와 함께 둡니다. 로그아웃하거나 사람이 바뀌면 옛 기록을 쓰지 않습니다.
  const [data, setData] = useState<{ owner: string; list: Summit[] } | null>(null);
  const [loadError, setLoadError] = useState<{ owner: string; message: string } | null>(null);
  const [saveError, setSaveError] = useState<SaveError | null>(null);
  const [pending, setPending] = useState<Set<number>>(new Set());
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token || !owner) return;
    let alive = true;
    fetchSummits(token)
      .then((list) => alive && setData({ owner, list }))
      .catch((e: unknown) => alive && setLoadError({ owner, message: message(e) }));
    return () => {
      alive = false;
    };
    // 토큰만 새로 바뀐 것(갱신)으로는 다시 부르지 않습니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner, attempt]);

  const list = useMemo(() => (owner && data?.owner === owner ? data.list : []), [data, owner]);
  const byId = useMemo(() => new Map(list.map((s) => [s.oreumId, s])), [list]);
  const failed = owner && loadError?.owner === owner ? loadError.message : null;
  const status: SummitControl["status"] = !owner ? "idle" : data?.owner === owner ? "ready" : failed ? "error" : "loading";

  const toggle = useCallback(
    async (oreumId: number) => {
      if (!token || !owner || status !== "ready" || pending.has(oreumId)) return;
      const before = byId.get(oreumId);
      const on = !before;
      const update = (fn: (l: Summit[]) => Summit[]) => setData((d) => (d && d.owner === owner ? { owner, list: fn(d.list) } : d));
      setSaveError(null);
      setPending((p) => new Set(p).add(oreumId));
      // 먼저 화면을 바꿉니다(시각은 서버 값으로 곧 바꿈)
      update((l) => (on ? withSummit(l, { oreumId, createdAt: new Date().toISOString() }) : withoutSummit(l, oreumId)));
      try {
        if (on) {
          const saved = await putSummit(token, oreumId);
          update((l) => withSummit(withoutSummit(l, oreumId), saved));
        } else {
          await deleteSummit(token, oreumId);
        }
      } catch (e) {
        // 실패하면 누르기 전으로 되돌립니다
        update((l) => (on ? withoutSummit(l, oreumId) : withSummit(l, before!)));
        setSaveError({ oreumId, message: message(e) });
      } finally {
        setPending((p) => {
          const next = new Set(p);
          next.delete(oreumId);
          return next;
        });
      }
    },
    [token, owner, status, pending, byId],
  );

  const retry = useCallback(() => {
    setLoadError(null);
    setAttempt((n) => n + 1);
  }, []);

  const saveErrorFor = useCallback((oreumId: number) => saveErrorOf(saveError, oreumId), [saveError]);

  return { loggedIn: Boolean(owner), status, byId, pending, error: failed, saveErrorFor, toggle, retry };
}
