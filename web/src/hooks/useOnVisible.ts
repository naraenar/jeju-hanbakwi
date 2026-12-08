"use client";

// 표시(목록 맨 아래의 빈 칸)가 화면에 보이면 onVisible 을 부릅니다. 리뷰를 맨 아래까지 내렸을 때 다음 묶음을 받는 데 씁니다.
// 스크롤 이벤트를 세는 대신 브라우저의 IntersectionObserver 를 씁니다(상세 패널처럼 안쪽 칸이 스크롤돼도 알려 줌).
import { useEffect, type RefObject } from "react";

/**
 * enabled: 받을 것이 남아 있고 받는 중이 아닐 때만 true.
 * watchKey: 목록 길이처럼 받을 때마다 바뀌는 값. 바뀌면 다시 지켜봅니다 —
 * 30개를 받아도 화면을 다 채우지 못해 표시가 계속 보이면, "새로 보임" 알림이 오지 않아 멈추기 때문입니다.
 */
export function useOnVisible(ref: RefObject<Element | null>, enabled: boolean, onVisible: () => void, watchKey: unknown) {
  useEffect(() => {
    const target = ref.current;
    if (!enabled || !target || typeof IntersectionObserver === "undefined") return;
    // 바닥에 닿기 조금 전(200px)부터 받기 시작해 기다림을 줄입니다
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && onVisible(), { rootMargin: "200px 0px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [ref, enabled, onVisible, watchKey]);
}
