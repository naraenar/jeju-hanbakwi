// 프로필 아이콘: 우리가 준비한 펠트 그림 중에서만 고릅니다(사진 올리기 없음).
// 고른 값은 Supabase 로그인 계정의 user_metadata.profile_icon 에 아이콘 이름(id)만 저장합니다.

export const PROFILE_ICONS = [
  { id: "dolharubang", label: "돌하르방" },
  { id: "tangerine", label: "감귤" },
  { id: "blackpig", label: "흑돼지" },
  { id: "roedeer", label: "노루" },
  { id: "camellia", label: "동백꽃" },
  { id: "sea", label: "바다" },
  { id: "canola", label: "유채꽃" },
  { id: "haenyeo", label: "해녀" },
] as const;

export type ProfileIconId = (typeof PROFILE_ICONS)[number]["id"];

/** 처음 고를 때 미리 골라 두는 것 · 아직 안 골랐을 때 보여 줄 것 */
export const DEFAULT_PROFILE_ICON: ProfileIconId = "dolharubang";

export function isProfileIconId(value: unknown): value is ProfileIconId {
  return PROFILE_ICONS.some((icon) => icon.id === value);
}

/**
 * 계정에 저장된 값을 읽습니다. 아직 안 골랐거나, 지금은 없는 아이콘 이름이면 null.
 * (null 이면 처음 로그인한 것으로 보고 고르기 창을 띄웁니다)
 */
export function readProfileIcon(metadata: Record<string, unknown> | null | undefined): ProfileIconId | null {
  const value = metadata?.profile_icon;
  return isProfileIconId(value) ? value : null;
}

export function profileLabel(id: ProfileIconId): string {
  return PROFILE_ICONS.find((icon) => icon.id === id)?.label ?? "";
}
