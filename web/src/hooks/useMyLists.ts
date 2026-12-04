"use client";

// 마이페이지 목록 상태: 내 완등 · 내 리뷰 · 오름 목록(이름 찾기용)을 한꺼번에 불러옵니다.
// 서버는 lib/api.ts 로만 부릅니다. 불러오는 중 · 다 받음 · 오류는 useLoad 가 맡습니다.
import { useCallback } from "react";
import { fetchMyReviews, fetchOreums, fetchSummits } from "@/lib/api";
import { BRAND } from "@/lib/brand";
import { withOreumNames, type WithOreum } from "@/lib/my-lists";
import type { Review } from "@/lib/reviews";
import type { Summit } from "@/lib/summits";
import { useLoad } from "./useOreums";

export type MyLists = { summits: WithOreum<Summit>[]; reviews: WithOreum<Review>[] };

/**
 * owner: 누구의 목록인지(이메일). 토큰은 한 시간마다 바뀌므로 토큰이 아니라 사람이 바뀔 때만 다시 불러옵니다.
 */
export function useMyLists(token: string, owner: string) {
  const load = useCallback(async (): Promise<MyLists> => {
    const [summits, reviews, oreums] = await Promise.all([fetchSummits(token), fetchMyReviews(token), fetchOreums()]);
    const fallback = BRAND.myPage.unknownOreum;
    return { summits: withOreumNames(summits, oreums, fallback), reviews: withOreumNames(reviews, oreums, fallback) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);
  return useLoad(load);
}
