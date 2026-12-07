"use client";

// 관리자 계정 목록 · 넣기 · 빼기 상태. 서버(/admin/admins)는 lib/api.ts 로만 부릅니다.
import { useCallback, useEffect, useState } from "react";
import { addAdmin, fetchAdmins, removeAdmin } from "@/lib/api";
import type { AdminAccount } from "@/lib/admin";

export type AdminAccountsState = {
  status: "loading" | "ready" | "error";
  /** 주인 관리자 (뺄 수 없음) */
  owner: string;
  admins: AdminAccount[];
  error: string | null;
  /** 넣기 · 빼기 중이면 true (버튼을 막음) */
  busy: boolean;
  /** 실패하면 화면에 보여 줄 문구, 성공하면 null */
  add: (email: string) => Promise<string | null>;
  remove: (email: string) => Promise<string | null>;
  retry: () => void;
};

const message = (e: unknown) => (e instanceof Error ? e.message : "알 수 없는 오류가 났어요.");

export function useAdminAccounts(token: string): AdminAccountsState {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<{ attempt: number; owner: string; admins: AdminAccount[] } | null>(null);
  const [failed, setFailed] = useState<{ attempt: number; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchAdmins(token)
      .then((r) => alive && setData({ attempt, ...r }))
      .catch((e: unknown) => alive && setFailed({ attempt, message: message(e) }));
    return () => {
      alive = false;
    };
    // 토큰은 한 시간마다 새로 바뀌므로 다시 부르는 까닭으로 삼지 않습니다(화면을 처음 열 때 · 다시 시도할 때만)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const ready = data?.attempt === attempt ? data : null;
  const error = !ready && failed?.attempt === attempt ? failed.message : null;

  const add = useCallback(
    async (email: string) => {
      setBusy(true);
      try {
        const added = await addAdmin(token, email);
        setData((d) => (d ? { ...d, admins: [...d.admins, added] } : d));
        return null;
      } catch (e) {
        return message(e);
      } finally {
        setBusy(false);
      }
    },
    [token],
  );

  const remove = useCallback(
    async (email: string) => {
      setBusy(true);
      try {
        await removeAdmin(token, email);
        setData((d) => (d ? { ...d, admins: d.admins.filter((a) => a.email !== email) } : d));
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
    owner: ready?.owner ?? "",
    admins: ready?.admins ?? [],
    error,
    busy,
    add,
    remove,
    retry: () => setAttempt((n) => n + 1),
  };
}
