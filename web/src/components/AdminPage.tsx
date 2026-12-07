"use client";

// 이 파일이 하는 일: 관리자 화면(/admin) 조립. 로그인 → 관리자 확인(서버) → 관리 메뉴 순서로 보여 줍니다.
// 관리자가 아니면 안내만 보여 줍니다. 화면을 숨겨도 관리자 주소는 서버가 따로 막습니다.
import { LogIn, RotateCcw } from "lucide-react";
import { useAdmin } from "@/hooks/useAdmin";
import { BRAND } from "@/lib/brand";
import { AdminAccounts } from "./AdminAccounts";
import { AdminOreums } from "./AdminOreums";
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
    body = (
      <>
        <Card>
          <AdminAccounts token={auth.token ?? ""} me={auth.email} />
        </Card>
        <Card>
          <AdminOreums token={auth.token ?? ""} />
        </Card>
        <Card>
          <p className="text-body text-soil-700">{text.intro}</p>
          <p className="mt-2 text-caption text-soil-600">{text.reviewsHint}</p>
          <ul className="mt-4 space-y-2">
            {text.sections.map((label) => (
              <li key={label} className="flex items-center justify-between gap-3 rounded-pill bg-soil-100 px-4 py-2 text-body text-soil-800">
                {label}
                <span className="shrink-0 text-caption text-soil-500">{text.soon}</span>
              </li>
            ))}
          </ul>
        </Card>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[560px] space-y-6 px-4 pb-16 pt-8 md:max-w-[800px] md:pt-12">
        <h1 className="text-center font-display text-display-sm text-soil-900">{text.title}</h1>
        {body}
      </main>
    </>
  );
}
