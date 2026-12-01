"use client";

// 서버에서 오름 전체를 받아 오는 상태: 불러오는 중 · 다 받음 · 오류. (서버가 꺼져 있어도 화면은 죽지 않습니다)
import { useCallback, useEffect, useState } from "react";
import { fetchOreums } from "@/lib/api";
import type { Oreum } from "@/lib/oreum";

export type LoadState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string };

export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true; // 화면을 떠난 뒤 늦게 온 응답은 버립니다
    load()
      .then((data) => alive && setState({ status: "ready", data }))
      .catch((e: unknown) =>
        alive && setState({ status: "error", message: e instanceof Error ? e.message : "알 수 없는 오류가 났어요." }),
      );
    return () => {
      alive = false;
    };
  }, [load, attempt]);

  /** 다시 시도 */
  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}

export function useOreums() {
  return useLoad<Oreum[]>(fetchOreums);
}
