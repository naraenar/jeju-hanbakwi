"use client";

// 이 파일이 하는 일: 로그인 상태(이메일·토큰)를 사이트 전체에 나눠 주고, 구글 로그인·로그아웃을 실행하는 React context.
// 보여 주기만 하는 컴포넌트가 아니라 "기능이 본질"인 예외입니다(Supabase 호출은 로그인에만 씁니다).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { deleteMe } from "@/lib/api";
import { isSessionGone, loginRedirectUrl } from "@/lib/auth";
import { clearDeleteIntent, markDeleteIntent, takeDeleteIntent } from "@/lib/delete-intent";
import { nicknameError, normalizeNickname, readNickname } from "@/lib/nickname";
import { readProfileIcon, type ProfileIconId } from "@/lib/profile";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

type AuthState = {
  /** 세션을 아직 확인하는 중이면 true */
  loading: boolean;
  /** Supabase 설정 값이 있는지(없으면 로그인 버튼 대신 안내를 보여 줍니다) */
  configured: boolean;
  email: string | null;
  /** 나중에 API 요청의 Authorization: Bearer 에 넣을 토큰. 로그인 전이면 null */
  token: string | null;
  /** 로그인 중 오류 문구(구글 창을 못 띄웠을 때 등) */
  error: string | null;
  /** 고른 프로필 아이콘. 로그인 전이거나 아직 안 골랐으면 null */
  profileIcon: ProfileIconId | null;
  /** 로그인했는데 프로필을 아직 안 골랐으면 true → 고르기 창을 띄웁니다(처음 로그인) */
  needsProfile: boolean;
  /** 고른 아이콘을 계정에 저장. 실패하면 false */
  saveProfileIcon: (icon: ProfileIconId) => Promise<boolean>;
  /** 마이페이지에서 정한 닉네임. 아직 안 정했으면 null (화면은 brand 의 기본 이름을 씁니다) */
  nickname: string | null;
  /** 닉네임 저장(규칙은 lib/nickname.ts 로 먼저 확인). 실패하면 false */
  saveNickname: (nickname: string) => Promise<boolean>;
  /** next: 로그인을 마치고 돌아올 경로. Supabase 대시보드의 Redirect URLs 에도 등록돼 있어야 합니다. */
  signInWithGoogle: (next?: string) => Promise<void>;
  signOut: () => Promise<void>;
  /**
   * 탈퇴 1단계: "탈퇴하려던 중"을 적어 두고 구글 로그인을 한 번 더 하러 갑니다(구글 연결을 끊을 새 토큰을 받으려고).
   * 구글을 띄우지 못하면 보여 줄 문구, 떠나면 null. 돌아오면 2단계(서버에 탈퇴 요청)가 저절로 이어집니다.
   */
  deleteAccount: () => Promise<string | null>;
  /** 구글에서 돌아온 뒤의 탈퇴 진행 상황. 탈퇴 중이 아니면 null */
  deleteState: DeleteState | null;
  clearDeleteState: () => void;
  /** 실패 창의 "다시 시도": 구글부터 다시. 구글을 띄우지 못하면 그 문구를 실패 창에 그대로 보여 줍니다 */
  retryDelete: () => Promise<void>;
};

export type DeleteState =
  | { phase: "working" }
  | { phase: "error"; message: string }
  | { phase: "done"; googleDisconnected: boolean };

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  // 설정이 없으면 확인할 세션도 없으므로 처음부터 loading=false
  const [loading, setLoading] = useState(supabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [deleteState, setDeleteState] = useState<DeleteState | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;

    // 탈퇴 2단계: 구글 로그인을 한 번 더 하고 돌아왔으면, 새로 받은 구글 토큰(provider_token)과 함께 서버에 탈퇴를 요청합니다.
    async function finishDelete(current: Session) {
      setDeleteState({ phase: "working" });
      try {
        const { googleDisconnected } = await deleteMe(current.access_token, current.provider_token);
        // 계정은 이미 지워졌으므로 Supabase 에 묻지 않고 이 기기의 로그인 정보만 지웁니다.
        await supabase!.auth.signOut({ scope: "local" });
        setDeleteState({ phase: "done", googleDisconnected });
      } catch (e) {
        setDeleteState({ phase: "error", message: e instanceof Error ? e.message : "탈퇴를 처리하지 못했어요." });
      }
    }

    // 처음 열 때의 세션(구글에서 돌아온 직후 주소에 붙은 값도 여기서 처리됩니다)
    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        setSession(data.session);
        // 탈퇴를 시작한 계정이 구글에 새로 다녀왔을 때만 (취소하고 뒤로 왔거나 다른 계정을 골랐으면 지우지 않음)
        const who = { email: data.session?.user.email, signedInAt: data.session?.user.last_sign_in_at };
        if (takeDeleteIntent(window.sessionStorage, Date.now(), who) && data.session) {
          void finishDelete(data.session);
          return;
        }
        // getSession 은 이 기기에 남은 값만 읽어, 다른 곳에서 탈퇴 · 로그아웃해 서버엔 없는 세션도 "로그인됨"으로 보입니다.
        // 그러면 머리글은 로그인 상태인데 저장은 모두 실패하므로, 서버에 한 번 물어 없어졌으면 이 기기 정보도 지웁니다.
        if (data.session) {
          const { error: userError } = await supabase.auth.getUser();
          if (isSessionGone(userError)) await supabase.auth.signOut({ scope: "local" });
        }
      })
      // Supabase 에 닿지 못해도 사이트는 로그인 전 상태로 계속 보이게 합니다.
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
    // 로그인·로그아웃·토큰 갱신이 일어날 때마다 알려 줍니다.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async (next: string = "/") => {
    const supabase = getSupabase();
    if (!supabase) return;
    setError(null);
    // 그냥 로그인하는 것은 탈퇴가 아닙니다 (남은 탈퇴 기록이 있어도 버림)
    clearDeleteIntent(window.sessionStorage);
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: loginRedirectUrl(window.location.origin, next) },
    });
    if (signInError) setError("구글 로그인을 시작하지 못했어요. 잠시 뒤 다시 눌러 주세요.");
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    clearDeleteIntent(window.sessionStorage); // 로그아웃하면 탈퇴도 그만둔 것
    const { error: signOutError } = await supabase.auth.signOut();
    // Supabase 에 닿지 못하면 로그인 정보가 이 기기에 그대로 남습니다.
    // 그때는 이 기기에 저장된 것만이라도 지워, 로그아웃을 눌렀는데 계속 로그인돼 있는 일이 없게 합니다.
    if (signOutError) await supabase.auth.signOut({ scope: "local" });
  }, []);

  // 프로필 아이콘은 새 테이블 없이 로그인 계정의 user_metadata 에 이름만 둡니다(Supabase 로그인 기능 안의 일).
  // 저장하면 onAuthStateChange(USER_UPDATED)가 새 세션을 알려 줘서 화면이 저절로 바뀝니다.
  // 닉네임도 같은 자리(user_metadata)에 둡니다. 넘긴 칸만 바뀌고 다른 칸(profile_icon 등)은 그대로입니다.
  const saveMetadata = useCallback(async (data: Record<string, string>) => {
    const supabase = getSupabase();
    if (!supabase) return false;
    try {
      const { error: updateError } = await supabase.auth.updateUser({ data });
      if (!updateError) return true;
      // 왜 실패했는지 화면 문구만으로는 알 수 없어 개발자 도구 콘솔에 남깁니다(토큰 · 키는 들어 있지 않음).
      console.warn("[계정 정보 저장 실패]", updateError.status, updateError.code, updateError.message);
      // 서버에 이미 없는 로그인이면 다시 눌러도 계속 실패하므로, 이 기기 정보를 지워 다시 로그인하게 합니다.
      if (isSessionGone(updateError)) await supabase.auth.signOut({ scope: "local" });
      return false;
    } catch (e) {
      console.warn("[계정 정보 저장 실패]", e);
      return false;
    }
  }, []);
  const saveProfileIcon = useCallback((icon: ProfileIconId) => saveMetadata({ profile_icon: icon }), [saveMetadata]);
  const saveNickname = useCallback(
    (value: string) => (nicknameError(value) ? Promise.resolve(false) : saveMetadata({ nickname: normalizeNickname(value) })),
    [saveMetadata],
  );

  // 계정 삭제는 비밀 키가 필요해 화면이 아니라 서버가 합니다. 화면은 토큰만 보냅니다.
  // 구글 토큰은 로그인 직후에만 세션에 있고 1시간쯤이면 못 쓰게 되므로, 탈퇴할 때마다 구글 로그인을 한 번 더 해 새로 받습니다.
  const token = session?.access_token ?? null;
  const deleteAccount = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase || !token) return "로그인한 뒤에 탈퇴할 수 있어요.";
    markDeleteIntent(window.sessionStorage, Date.now(), { email: session?.user.email, signedInAt: session?.user.last_sign_in_at });
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: loginRedirectUrl(window.location.origin, window.location.pathname + window.location.search) },
    });
    if (signInError) {
      clearDeleteIntent(window.sessionStorage); // 떠나지 못했으니 기록도 지움
      return "구글 확인을 시작하지 못했어요. 잠시 뒤 다시 눌러 주세요.";
    }
    return null;
  }, [token, session]);

  const clearDeleteState = useCallback(() => setDeleteState(null), []);
  // 창을 먼저 닫지 않습니다: 구글로 떠나면 페이지가 바뀌고, 떠나지 못하면 같은 창에 새 문구가 남습니다
  const retryDelete = useCallback(async () => {
    const message = await deleteAccount();
    if (message) setDeleteState({ phase: "error", message });
  }, [deleteAccount]);

  const profileIcon = readProfileIcon(session?.user.user_metadata);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      configured: supabaseConfigured,
      email: session?.user.email ?? null,
      token,
      error,
      profileIcon,
      needsProfile: Boolean(session) && profileIcon === null,
      saveProfileIcon,
      nickname: readNickname(session?.user.user_metadata),
      saveNickname,
      signInWithGoogle,
      signOut,
      deleteAccount,
      deleteState,
      clearDeleteState,
      retryDelete,
    }),
    [loading, session, token, error, profileIcon, saveProfileIcon, saveNickname, signInWithGoogle, signOut, deleteAccount, deleteState, clearDeleteState, retryDelete],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth 는 AuthProvider 안에서만 쓸 수 있어요.");
  return value;
}
