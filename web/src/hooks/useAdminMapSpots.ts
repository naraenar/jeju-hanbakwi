"use client";

// 관리자 지도 추천 목록 · 저장 · 지우기 · AI 초안 상태. 서버(/admin/map-spots)는 lib/api.ts 로만 부릅니다.
// 오름 고르기 칸을 채우려고 오름 목록(숨긴 것 빼고)도 함께 불러옵니다.
import { useCallback, useEffect, useState } from "react";
import { deleteAdminMapSpot, draftMapSpot, fetchAdminMapSpots, fetchAdminOreums, saveAdminMapSpot, type MapSpotInput } from "@/lib/api";
import type { AdminOreum } from "@/lib/admin-oreum";
import type { MapSpot, MapSpotArt, SpotTextKey } from "@/lib/map-spots";

export type AdminMapSpotsState = {
  status: "loading" | "ready" | "error";
  spots: MapSpot[];
  /** 고를 수 있는 오름 (숨긴 것 빼고, 이름 가나다순) */
  oreums: AdminOreum[];
  error: string | null;
  busy: boolean;
  /** 실패하면 문구, 성공하면 null */
  save: (id: number | null, input: MapSpotInput) => Promise<string | null>;
  remove: (id: number) => Promise<string | null>;
  draft: (art: MapSpotArt, oreumId: number) => Promise<{ text: Record<SpotTextKey, string> } | { error: string }>;
  retry: () => void;
};

const message = (e: unknown) => (e instanceof Error ? e.message : "알 수 없는 오류가 났어요.");

export function useAdminMapSpots(token: string): AdminMapSpotsState {
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<{ attempt: number; spots: MapSpot[]; oreums: AdminOreum[] } | null>(null);
  const [failed, setFailed] = useState<{ attempt: number; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([fetchAdminMapSpots(token), fetchAdminOreums(token)])
      .then(([spots, oreums]) => alive && setData({ attempt, spots, oreums: oreums.filter((o) => !o.hidden) }))
      .catch((e: unknown) => alive && setFailed({ attempt, message: message(e) }));
    return () => {
      alive = false;
    };
    // 토큰은 한 시간마다 바뀌므로 다시 부르는 까닭으로 삼지 않습니다(처음 열 때 · 다시 시도할 때만)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const ready = data?.attempt === attempt ? data : null;
  const error = !ready && failed?.attempt === attempt ? failed.message : null;

  /** busy 를 켜고 끄며 일을 하고, 실패하면 문구를 돌려줍니다 */
  const run = useCallback(async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
      return null;
    } catch (e) {
      return message(e);
    } finally {
      setBusy(false);
    }
  }, []);

  const save = useCallback(
    (id: number | null, input: MapSpotInput) =>
      run(async () => {
        const saved = await saveAdminMapSpot(token, id, input);
        setData((d) =>
          d ? { ...d, spots: id === null ? [...d.spots, saved] : d.spots.map((s) => (s.id === id ? saved : s)) } : d,
        );
      }),
    [run, token],
  );

  const remove = useCallback(
    (id: number) =>
      run(async () => {
        await deleteAdminMapSpot(token, id);
        setData((d) => (d ? { ...d, spots: d.spots.filter((s) => s.id !== id) } : d));
      }),
    [run, token],
  );

  const draft = useCallback(
    async (art: MapSpotArt, oreumId: number) => {
      setBusy(true);
      try {
        return { text: await draftMapSpot(token, art, oreumId) };
      } catch (e) {
        return { error: message(e) };
      } finally {
        setBusy(false);
      }
    },
    [token],
  );

  return {
    status: ready ? "ready" : error ? "error" : "loading",
    spots: ready?.spots ?? [],
    oreums: ready?.oreums ?? [],
    error,
    busy,
    save,
    remove,
    draft,
    retry: () => setAttempt((n) => n + 1),
  };
}
