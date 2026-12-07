"use client";

// 관리자 오름 목록 · 저장 · 숨기기 상태. 서버(/admin/oreums)는 lib/api.ts 로만 부릅니다.
import { useCallback, useEffect, useState } from "react";
import { fetchAdminOreums, hideAdminOreum, restoreAdminOreum, saveAdminOreum } from "@/lib/api";
import type { AdminOreum, OreumInputBody } from "@/lib/admin-oreum";

export type AdminOreumsState = {
  status: "loading" | "ready" | "error";
  items: AdminOreum[];
  error: string | null;
  /** 저장 · 숨기기 중이면 true (버튼을 막음) */
  busy: boolean;
  /** id 가 null 이면 새로 넣기. 성공하면 저장된 오름, 실패하면 문구 */
  save: (id: number | null, input: OreumInputBody) => Promise<{ saved: AdminOreum } | { error: string }>;
  /** 실패하면 문구, 성공하면 null */
  setHidden: (id: number, hidden: boolean) => Promise<string | null>;
  retry: () => void;
};

const message = (e: unknown) => (e instanceof Error ? e.message : "알 수 없는 오류가 났어요.");

/** 목록 순서(이름 가나다순, 같은 이름은 연번 순)를 서버와 같게 지킵니다 */
function putInOrder(items: AdminOreum[], changed: AdminOreum): AdminOreum[] {
  const rest = items.filter((o) => o.id !== changed.id);
  return [...rest, changed].sort((a, b) => (a.name === b.name ? a.id - b.id : a.name < b.name ? -1 : 1));
}

export function useAdminOreums(token: string): AdminOreumsState {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<{ attempt: number; items: AdminOreum[] } | null>(null);
  const [failed, setFailed] = useState<{ attempt: number; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchAdminOreums(token)
      .then((items) => alive && setData({ attempt, items }))
      .catch((e: unknown) => alive && setFailed({ attempt, message: message(e) }));
    return () => {
      alive = false;
    };
    // 토큰은 한 시간마다 바뀌므로 다시 부르는 까닭으로 삼지 않습니다(처음 열 때 · 다시 시도할 때만)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const ready = data?.attempt === attempt ? data : null;
  const error = !ready && failed?.attempt === attempt ? failed.message : null;

  const save = useCallback(
    async (id: number | null, input: OreumInputBody) => {
      setBusy(true);
      try {
        const saved = await saveAdminOreum(token, id, input);
        setData((d) => (d ? { ...d, items: putInOrder(d.items, saved) } : d));
        return { saved };
      } catch (e) {
        return { error: message(e) };
      } finally {
        setBusy(false);
      }
    },
    [token],
  );

  const setHidden = useCallback(
    async (id: number, hidden: boolean) => {
      setBusy(true);
      try {
        if (hidden) await hideAdminOreum(token, id);
        const shown = hidden ? null : await restoreAdminOreum(token, id);
        setData((d) =>
          d ? { ...d, items: d.items.map((o) => (o.id !== id ? o : shown ?? { ...o, hidden: true })) } : d,
        );
        return null;
      } catch (e) {
        return message(e);
      } finally {
        setBusy(false);
      }
    },
    [token],
  );

  return {
    status: ready ? "ready" : error ? "error" : "loading",
    items: ready?.items ?? [],
    error,
    busy,
    save,
    setHidden,
    retry: () => setAttempt((n) => n + 1),
  };
}
