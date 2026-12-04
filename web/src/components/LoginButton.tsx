"use client";

// 이 파일이 하는 일: 머리글 오른쪽의 로그인 칸.
// 로그인 전 → "로그인" 버튼(구글로 로그인), 로그인 후 → 프로필(누르면 로그아웃 메뉴, ProfileMenu), 설정이 없으면 → 작은 안내 문구.
// 처음 로그인해 프로필을 아직 안 골랐으면 고르기 창(ProfilePicker)을 띄웁니다.
import { DEFAULT_PROFILE_ICON } from "@/lib/profile";
import { useAuth } from "./AuthProvider";
import { ProfileMenu } from "./ProfileMenu";
import { ProfilePicker } from "./ProfilePicker";
import { secondaryButton } from "./ui";

export function LoginButton() {
  const { loading, configured, email, error, profileIcon, needsProfile, saveProfileIcon, signInWithGoogle, signOut, deleteAccount } = useAuth();

  // 서버가 없어도 사이트는 동작해야 하므로, 설정이 비면 버튼 대신 안내만 보여 줍니다.
  if (!configured) {
    return (
      <span className="text-caption text-soil-500" title="web/.env.local 에 Supabase 주소와 공개 키를 넣으면 로그인할 수 있어요">
        로그인 준비 중
      </span>
    );
  }
  if (loading) {
    return <span className="text-caption text-soil-500">확인 중…</span>;
  }
  if (email) {
    return (
      <>
        {/* 처음 로그인했으면(아직 안 골랐으면) 프로필 고르기 창 */}
        {needsProfile && <ProfilePicker onSave={saveProfileIcon} />}
        <ProfileMenu email={email} icon={profileIcon ?? DEFAULT_PROFILE_ICON} onSignOut={signOut} onDeleteAccount={deleteAccount} />
      </>
    );
  }
  return (
    <div className="flex items-center gap-2">
      {error && (
        <span role="alert" className="hidden text-caption text-error sm:inline">
          {error}
        </span>
      )}
      <button
        type="button"
        // 로그인 뒤에는 지금 보던 화면으로 돌아옵니다.
        onClick={() => signInWithGoogle(window.location.pathname + window.location.search)}
        className={`${secondaryButton} h-10 px-4`}
      >
        로그인
      </button>
    </div>
  );
}
