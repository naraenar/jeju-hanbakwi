"use client";

// 내 위치 (브라우저의 위치 기능). "내 위치" 버튼을 눌렀을 때만 권한을 묻습니다.
// 위치는 이 기기의 화면에서만 쓰고 서버로 보내거나 저장하지 않습니다.
import { useCallback, useState } from "react";
import { isOnMap } from "@/lib/jeju-map";

export type MyLocation =
  | { status: "idle" }
  | { status: "locating" }
  | { status: "ok"; lat: number; lng: number }
  /** 위치는 찾았지만 제주 지도 밖 */
  | { status: "outside" }
  /** 위치 권한을 허용하지 않음 */
  | { status: "denied" }
  /** 위치 기능이 없거나, 찾지 못했거나, 시간이 너무 걸림 */
  | { status: "unavailable" };

export function useMyLocation() {
  const [state, setState] = useState<MyLocation>({ status: "idle" });

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setState({ status: "unavailable" });
      return;
    }
    setState({ status: "locating" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setState(isOnMap(coords.latitude, coords.longitude) ? { status: "ok", lat: coords.latitude, lng: coords.longitude } : { status: "outside" }),
      (error) => setState({ status: error.code === error.PERMISSION_DENIED ? "denied" : "unavailable" }),
      // 1분 안에 찾은 위치는 다시 써도 됩니다(배터리 · 기다림 줄이기)
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  return { state, locate };
}
