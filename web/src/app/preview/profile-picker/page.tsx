// 디자인 확인 화면: 처음 로그인하면 뜨는 프로필 고르기 창. 로그인하지 않아도 모양을 볼 수 있게 했습니다.
// 여기서 "이 친구로 할게요"를 눌러도 저장하지 않습니다. 실제 서비스 화면이 아니라 검색 엔진에는 올리지 않습니다.
import type { Metadata } from "next";
import { ProfilePickerPreview } from "@/components/ProfilePickerPreview";

export const metadata: Metadata = {
  title: "프로필 고르기 미리 보기",
  robots: { index: false },
};

export default function ProfilePickerPreviewPage() {
  return <ProfilePickerPreview />;
}
