// 마이페이지: 닉네임 · 프로필 바꾸기 · 탈퇴. 로그인한 사람만 쓰며, 로그인 전에는 로그인 버튼을 보여 줍니다.
// 로그인 상태는 브라우저에만 있으므로 화면 조립은 MyPage(브라우저 컴포넌트)가 합니다.
import type { Metadata } from "next";
import { MyPage } from "@/components/MyPage";

export const metadata: Metadata = {
  title: "마이페이지",
  robots: { index: false },
};

export default function MyPageRoute() {
  return <MyPage />;
}
