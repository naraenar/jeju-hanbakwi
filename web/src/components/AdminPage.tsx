"use client";

// 이 파일이 하는 일: 관리자 화면(/admin) 조립. 로그인 → 관리자 확인(서버) → 관리 메뉴 순서로 보여 줍니다.
// 관리자가 아니면 안내만 보여 줍니다. 화면을 숨겨도 관리자 주소는 서버가 따로 막습니다.
import { LogIn, RotateCcw } from "lucide-react";
import { useAdmin } from "@/hooks/useAdmin";
import { BRAND } from "@/lib/brand";
import { AdminTabs } from "./AdminTabs";
import { useAuth } from "./AuthProvider";
import { SiteHeader } from "./SiteHeader";
import { primaryButton, secondaryButton } from "./ui";

const text = BRAND.admin;

function Card({ children }: { children: React.ReactNode }) {
  return <section className="felt stitch-soil rounded-card bg-white p-5 sm:p-6">{children}</section>;
}

export function AdminPage() {
  const auth = useAuth();
  const admin = useAdmin(auth.token, auth.email);

  let body: React.ReactNode;
  if (!auth.configured) {
    body = <p className="text-center text-body text-soil-700">{BRAND.myPage.notConfigured}</p>;
  } else if (auth.loading || admin.status === "loading") {
    body = (
      <p aria-busy="true" className="animate-pulse text-center text-body text-soil-600">
        {text.checking}
      </p>
    );
  } else if (!auth.email) {
    body = (
      <Card>
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <p className="text-body text-soil-700">{text.needLogin}</p>
          <button type="button" onClick={() => auth.signInWithGoogle("/admin")} className={primaryButton}>
            <LogIn size={18} aria-hidden="true" />
            {BRAND.myPage.login}
          </button>
        </div>
      </Card>
    );
  } else if (admin.status === "error") {
    body = (
      <Card>
        <div role="alert" className="flex flex-col items-center gap-4 py-4 text-center">
          <p className="text-body text-error">{text.checkError}</p>
          <button type="button" onClick={admin.retry} className={secondaryButton}>
            <RotateCcw size={18} aria-hidden="true" />
            {text.retry}
          </button>
        </div>
      </Card>
    );
  } else if (!admin.isAdmin) {
    body = (
      <Card>
        <p className="py-4 text-center text-body text-soil-700">{text.notAdmin}</p>
      </Card>
    );
  } else {
    // 관리자면 제목 "관리자"를 탭 칸(AdminTabs) 맨 위에 둡니다 (마이페이지와 같게)
    body = <AdminTabs token={auth.token ?? ""} me={auth.email} />;
  }

  const showTabs = auth.configured && !auth.loading && admin.status !== "loading" && !!auth.email && admin.status !== "error" && admin.isAdmin;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[560px] space-y-6 px-4 pb-16 pt-8 md:max-w-[800px] md:pt-12">
        {!showTabs && <h1 className="text-center font-display text-display-sm text-soil-900">{text.title}</h1>}
        {body}
      </main>
    </>
  );
}
