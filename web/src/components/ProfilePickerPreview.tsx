"use client";

// /preview/profile-picker 에서 쓰는 미리 보기: 고르기 창을 띄우고, 누르면 저장 대신 고른 것을 보여 줍니다.
import { useState } from "react";
import { profileLabel, type ProfileIconId } from "@/lib/profile";
import { DeleteAccountDone } from "./DeleteAccountDialog";
import { ProfileIcon } from "./ProfileIcon";
import { ProfileMenu } from "./ProfileMenu";
import { ProfilePicker } from "./ProfilePicker";
import { secondaryButton } from "./ui";

export function ProfilePickerPreview() {
  const [picked, setPicked] = useState<ProfileIconId | null>(null);
  // 탈퇴를 마친 뒤 안내 창 두 가지(구글 연결 끊음 / 못 끊음)를 눌러 볼 수 있게
  const [done, setDone] = useState<boolean | null>(null);

  if (!picked) {
    return (
      <ProfilePicker
        onSave={async (icon) => {
          setPicked(icon);
          return true;
        }}
      />
    );
  }
  return (
    <main className="flex flex-col items-center gap-4 p-10">
      {/* 머리글의 프로필 메뉴도 여기서 눌러 볼 수 있게 (로그아웃은 동작하지 않음) */}
      {/* 탈퇴는 확인 창까지만: 누르면 실패 문구가 어떻게 보이는지 보여 줍니다 */}
      <ProfileMenu
        email="jeju.walker@example.com"
        icon={picked}
        onSignOut={() => setPicked(null)}
        onDeleteAccount={async () => "미리 보기라 탈퇴하지 않아요."}
      />
      <ProfileIcon icon={picked} size={96} />
      <p className="font-display text-title text-soil-900">{profileLabel(picked)}을(를) 골랐어요 (미리 보기라 저장하지 않음)</p>
      <button type="button" onClick={() => setPicked(null)} className={secondaryButton}>
        다시 고르기
      </button>
      <div className="flex gap-2">
        <button type="button" onClick={() => setDone(true)} className={secondaryButton}>
          탈퇴 마침 (구글 끊음)
        </button>
        <button type="button" onClick={() => setDone(false)} className={secondaryButton}>
          탈퇴 마침 (구글 못 끊음)
        </button>
      </div>
      {done !== null && <DeleteAccountDone googleDisconnected={done} onClose={() => setDone(null)} />}
    </main>
  );
}
