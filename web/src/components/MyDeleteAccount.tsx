"use client";

// 이 파일이 하는 일: 마이페이지 맨 아래의 탈퇴 칸(붉은 "탈퇴하기" → 확인 창).
// 확인 창에서 누르면 구글 로그인을 한 번 더 하러 떠나고(1단계), 돌아온 뒤의 진행 창은 머리글(LoginButton)이 보여 줍니다(2단계).
import { useState } from "react";
import { UserX } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { DeleteAccountDialog } from "./DeleteAccountDialog";

type Props = {
  /** 탈퇴 1단계(구글로 떠나기). 떠나지 못하면 보여 줄 문구, 떠나면 null */
  onDeleteAccount: () => Promise<string | null>;
};

export function MyDeleteAccount({ onDeleteAccount }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setLeaving(true);
    setError(null);
    const message = await onDeleteAccount();
    // 성공하면 구글 화면으로 넘어가므로, 떠나지 못했을 때만 되돌립니다.
    if (message) {
      setError(message);
      setLeaving(false);
    }
  }

  return (
    <div className="space-y-2">
      <h2 className="font-display text-card-title text-soil-900">{BRAND.myPage.deleteTitle}</h2>
      <p className="text-caption text-soil-600">{BRAND.myPage.deleteHelp}</p>
      {/* 되돌릴 수 없는 일이라 붉은 글자로 구분하고, 누르면 확인 창을 한 번 더 띄웁니다 */}
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-2 rounded-pill px-3 py-2 font-display text-body text-error hover:bg-soil-100"
      >
        <UserX size={18} aria-hidden="true" />
        {BRAND.deleteAccount.menu}
      </button>
      {confirming && (
        <DeleteAccountDialog
          working={leaving ? BRAND.deleteAccount.leaving : null}
          error={error}
          onConfirm={start}
          onClose={() => {
            setConfirming(false);
            setError(null);
          }}
        />
      )}
    </div>
  );
}
