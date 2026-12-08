"use client";

// 이 파일이 하는 일: 머리글 오른쪽의 로그인 칸.
// 로그인 전 → "로그인" 버튼(구글로 로그인), 로그인 후 → 프로필(누르면 마이페이지 · 로그아웃 메뉴, ProfileMenu), 설정이 없으면 → 작은 안내 문구.
// 처음 로그인해 프로필을 아직 안 골랐으면 고르기 창(ProfilePicker)을 띄웁니다.
// 탈퇴하러 구글에 다녀온 뒤에는 진행 상황(탈퇴하는 중 · 실패 · 마침)을 창으로 보여 줍니다.
import { useAdmin } from "@/hooks/useAdmin";
import { BRAND } from "@/lib/brand";
import { DEFAULT_PROFILE_ICON } from "@/lib/profile";
import { useAuth } from "./AuthProvider";
import { FeltGoogleLogo } from "./FeltGoogleLogo";
import { DeleteAccountDialog, DeleteAccountDone } from "./DeleteAccountDialog";
import { ProfileMenu } from "./ProfileMenu";
import { ProfilePicker } from "./ProfilePicker";
import { secondaryButton } from "./ui";

export function LoginButton() {
  const { loading, configured, email, token, error, profileIcon, needsProfile, saveProfileIcon, nickname, signInWithGoogle, signOut, deleteState, clearDeleteState, retryDelete } =
    useAuth();
  const admin = useAdmin(token, email);

  // 구글에서 돌아온 뒤의 탈퇴 창. 마쳤으면 로그아웃된 상태라 아래 어느 화면과도 함께 보입니다.
  const deleteDialog =
    deleteState?.phase === "done" ? (
      <DeleteAccountDone googleDisconnected={deleteState.googleDisconnected} onClose={clearDeleteState} />
    ) : deleteState ? (
      <DeleteAccountDialog
        working={deleteState.phase === "working" ? BRAND.deleteAccount.working : null}
        error={deleteState.phase === "error" ? deleteState.message : null}
        confirmText={BRAND.deleteAccount.retry}
        // 구글을 띄우지 못하면 이 창에 그 문구가 남습니다 (AuthProvider retryDelete)
        onConfirm={() => void retryDelete()}
        onClose={clearDeleteState}
      />
    ) : null;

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
        {needsProfile && !deleteState && <ProfilePicker onSave={saveProfileIcon} />}
        {deleteDialog}
        <ProfileMenu name={nickname ?? BRAND.myPage.noNickname} icon={profileIcon ?? DEFAULT_PROFILE_ICON} isAdmin={admin.isAdmin} onSignOut={signOut} />
      </>
    );
  }
  return (
    <div className="flex items-center gap-2">
      {deleteDialog}
      {error && (
        <span role="alert" className="hidden text-caption text-error sm:inline">
          {error}
        </span>
      )}
      <button
        type="button"
        // 로그인 뒤에는 지금 보던 화면으로 돌아옵니다.
        onClick={() => signInWithGoogle(window.location.pathname + window.location.search)}
        // 펠트 G 로 "구글로 로그인"임을 보여 주고, 화면 읽기에는 같은 뜻을 이름으로
        aria-label={BRAND.googleLogin}
        className={`${secondaryButton} h-10 pl-3 pr-4`}
      >
        <FeltGoogleLogo size={20} />
        <span className="optical-center">로그인</span>
      </button>
    </div>
  );
}
