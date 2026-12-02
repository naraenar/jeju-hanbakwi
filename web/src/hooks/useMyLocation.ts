"use client";

// 내 위치 (브라우저의 위치 기능). "내 위치" 버튼을 눌렀을 때만 권한을 묻습니다.
// 위치는 우리 서버로 보내거나 저장하지 않습니다. 길찾기를 누르면 출발지로 카카오맵 주소에 담겨 카카오로만 넘어갑니다.
import { useCallback, useEffect, useState } from "react";
import type { LatLng } from "@/lib/directions";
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

/**
 * 위치 권한을 이미 허용한 사람의 지금 위치 (길찾기 출발지용). 허용하지 않았으면 null.
 * 권한 창은 절대 띄우지 않습니다: 브라우저에 "이미 허용했나?"만 묻고(permissions.query), 허용했을 때만 위치를 읽습니다.
 * 권한을 묻는 기능이 없는 브라우저(옛 Safari 등)에서는 null — 길찾기는 도착지만 넘깁니다.
 */
export function useGrantedLocation(): LatLng | null {
  const [where, setWhere] = useState<LatLng | null>(null);

  useEffect(() => {
    let alive = true; // 상세 창을 닫은 뒤 늦게 온 위치는 버립니다
    if (typeof navigator === "undefined" || !("geolocation" in navigator) || !navigator.permissions?.query) return;
    navigator.permissions
      .query({ name: "geolocation" })
      .then((status) => {
        if (!alive || status.state !== "granted") return;
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => alive && setWhere({ lat: coords.latitude, lng: coords.longitude }),
          () => undefined, // 못 찾으면 도착지만
          // 길찾기 출발지라 대략이면 충분: 빨리 · 배터리 덜 쓰게, 5분 안에 찾은 위치는 다시 씀
          { enableHighAccuracy: false, timeout: 8_000, maximumAge: 300_000 },
        );
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  return where;
}
