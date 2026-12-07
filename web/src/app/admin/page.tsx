// 관리자 화면(/admin). 로그인 상태는 브라우저에만 있으므로 화면 조립은 AdminPage(브라우저 컴포넌트)가 합니다.
import type { Metadata } from "next";
import { AdminPage } from "@/components/AdminPage";

export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false },
};

export default function AdminRoute() {
  return <AdminPage />;
}
