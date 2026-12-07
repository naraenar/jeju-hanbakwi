"use client";

// 로그인한 사람이 관리자인지 서버(/me/admin)에 묻습니다. 서버는 lib/api.ts 로만 부릅니다.
// 이 값은 메뉴를 보여 줄지만 정합니다. 관리자 주소는 서버가 따로 막습니다(403).
import { useEffect, useState } from "react";
import { fetchAdminStatus } from "@/lib/api";

export type AdminCheck = {
  status: "idle" | "loading" | "ready" | "error";
  isAdmin: boolean;
  retry: () => void;
};

/** owner: 누구인지(이메일). 토큰은 자주 바뀌므로 사람이 바뀔 때만 다시 묻습니다 */
export function useAdmin(token: string | null, owner: string | null): AdminCheck {
  // 답은 "누구 것인지 · 몇 번째 물음인지"와 함께 둡니다. 로그아웃하거나 사람이 바뀌면 옛 답을 쓰지 않습니다.
  const [answer, setAnswer] = useState<{ owner: string; attempt: number; isAdmin: boolean | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token || !owner) return;
    let alive = true;
    fetchAdminStatus(token)
      .then((isAdmin) => alive && setAnswer({ owner, attempt, isAdmin }))
      .catch(() => alive && setAnswer({ owner, attempt, isAdmin: null }));
    return () => {
      alive = false;
    };
    // token 은 일부러 뺍니다: 한 시간마다 새로 받아도 같은 사람이면 다시 묻지 않습니다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner, attempt]);

  const retry = () => setAttempt((n) => n + 1);
  if (!token || !owner) return { status: "idle", isAdmin: false, retry };
  if (!answer || answer.owner !== owner || answer.attempt !== attempt) return { status: "loading", isAdmin: false, retry };
  if (answer.isAdmin === null) return { status: "error", isAdmin: false, retry };
  return { status: "ready", isAdmin: answer.isAdmin, retry };
}
