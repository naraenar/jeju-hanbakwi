"use client";

// 지도 장식 추천(GET /map-spots). 장식일 뿐이라 불러오지 못하면 조용히 빈 목록 — 지도와 오름 아이콘은 그대로 씁니다.
import { useEffect, useState } from "react";
import { fetchMapSpots } from "@/lib/api";
import type { MapSpot } from "@/lib/map-spots";

export function useMapSpots(): MapSpot[] {
  const [spots, setSpots] = useState<MapSpot[]>([]);
  useEffect(() => {
    let alive = true;
    fetchMapSpots()
      .then((s) => alive && setSpots(s))
      .catch(() => alive && setSpots([]));
    return () => {
      alive = false;
    };
  }, []);
  return spots;
}
