"use client";

// 이 파일이 하는 일: 마이페이지(/my) 화면 조립 — 로그인 뒤에는 왼쪽 탭(계정 설정 · 완등한 오름 관리 · 리뷰 관리) + 오른쪽 내용.
// 계정 설정 탭에 내 프로필 카드 · 닉네임 · 프로필 바꾸기 · 탈퇴 카드가 들어갑니다.
// 로그인 상태와 저장은 모두 AuthProvider 에서 가져옵니다. 로그인 전 · 확인 중 · 설정 없음도 각각 보여 줍니다.
import { LogIn } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { DEFAULT_PROFILE_ICON } from "@/lib/profile";
import { useAuth } from "./AuthProvider";
import { MyDeleteAccount } from "./MyDeleteAccount";
import { MyNicknameForm } from "./MyNicknameForm";
import { MyProfileIconForm } from "./MyProfileIconForm";
import { MyTabs } from "./MyTabs";
import { ProfileIcon } from "./ProfileIcon";
import { SiteHeader } from "./SiteHeader";
import { primaryButton } from "./ui";

const text = BRAND.myPage;

/** 흰 펠트 카드 한 칸 */
function Card({ children }: { children: React.ReactNode }) {
  return <section className="felt stitch-soil rounded-card bg-white p-5 sm:p-6">{children}</section>;
}

export function MyPage() {
  const auth = useAuth();

  let body: React.ReactNode;
  const loggedIn = auth.configured && !auth.loading && !!auth.email;
  if (!auth.configured) {
    body = <p className="text-center text-body text-soil-700">{text.notConfigured}</p>;
  } else if (auth.loading) {
    body = (
      <p aria-busy="true" className="animate-pulse text-center text-body text-soil-600">
        확인 중…
      </p>
    );
  } else if (!auth.email) {
    body = (
      // 로그인 전 카드는 탭이 없어 예전 폭(560px) 그대로
      <div className="mx-auto max-w-[560px]">
        <Card>
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <ProfileIcon icon={DEFAULT_PROFILE_ICON} size={72} />
            <p className="text-body text-soil-700">{text.needLogin}</p>
            <button type="button" onClick={() => auth.signInWithGoogle("/my")} className={primaryButton}>
              <LogIn size={18} aria-hidden="true" />
              {text.login}
            </button>
          </div>
        </Card>
      </div>
    );
  } else {
    const icon = auth.profileIcon ?? DEFAULT_PROFILE_ICON;
    body = (
      <MyTabs
        token={auth.token ?? ""}
        owner={auth.email}
        profile={
          <div className="space-y-5">
            {/* 내 프로필 카드: 계정 설정 탭에서만 보입니다. 저장하면 바로 바뀝니다(로그인 상태가 새로 알려 줌) */}
            <Card>
              <div className="flex items-center gap-4">
                <ProfileIcon icon={icon} size={72} />
                <div className="min-w-0">
                  <p className="truncate font-display text-title text-soil-900">{auth.nickname ?? text.noNickname}님</p>
                  {/* 이메일은 본인만 보는 마이페이지에서만 보여 줍니다(머리글 · 메뉴에는 닉네임만) */}
                  <p className="truncate text-caption text-soil-600">{auth.email}</p>
                </div>
              </div>
            </Card>
            <Card>
              {/* key: 다른 곳에서 바뀌면 칸을 새 값으로 다시 시작 */}
              <MyNicknameForm key={auth.nickname ?? ""} current={auth.nickname} onSave={auth.saveNickname} />
            </Card>
            <Card>
              <MyProfileIconForm key={icon} current={icon} onSave={auth.saveProfileIcon} />
            </Card>
            <Card>
              <MyDeleteAccount onDeleteAccount={auth.deleteAccount} />
            </Card>
          </div>
        }
      />
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[560px] space-y-6 md:max-w-[800px] px-4 pb-16 pt-8 md:pt-12">
        {/* 로그인 뒤에는 제목 "마이페이지"를 탭 칸(MyTabs) 맨 위에 둡니다 */}
        {!loggedIn && <h1 className="text-center font-display text-display-sm text-soil-900">{text.title}</h1>}
        {body}
      </main>
    </>
  );
}
