// 디자인 확인 화면: 일출 · 일몰 명소 추천의 모든 경우 (노을 · 밤 · 새벽 × 맑음 · 흐림 · 비 + 더운 날)
// 실제 서비스 화면이 아니라 검색 엔진에는 올리지 않습니다.
import type { Metadata } from "next";
import { SunSpotsGallery } from "@/components/SunSpotsGallery";

export const metadata: Metadata = {
  title: "일출 · 일몰 명소 추천 미리 보기",
  robots: { index: false },
};

export default function SunSpotsPreviewPage() {
  return <SunSpotsGallery />;
}
