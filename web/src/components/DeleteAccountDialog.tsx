"use client";

// 이 파일이 하는 일: 탈퇴 확인 창(DeleteAccountDialog)과 탈퇴를 마친 뒤의 안내 창(DeleteAccountDone).
// 되돌릴 수 없는 일이라 실수로 누르지 않게 붉은 버튼을 따로 한 번 더 눌러야 합니다.
// 탈퇴는 "구글 로그인 한 번 더 → 돌아와서 지우기" 두 단계라, 같은 확인 창을 두 번 씁니다:
//   떠나기 전(ProfileMenu) — "구글로 가는 중…" / 돌아온 뒤(LoginButton) — "탈퇴하는 중…" 또는 실패 문구와 "다시 시도"
// 상태는 부르는 쪽이 들고, 이 창은 보여 주기만 합니다.
import { useEffect } from "react";
import { BRAND } from "@/lib/brand";
import { primaryButton, secondaryButton } from "./ui";
import { claimEscape } from "@/lib/escape";

type Props = {
  /** 처리 중이면 그때 보여 줄 문구(버튼은 눌리지 않음), 아니면 null */
  working: string | null;
  /** 실패했을 때 보여 줄 문구 */
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
  /** 붉은 버튼 글자 (실패 뒤에는 "다시 시도") */
  confirmText?: string;
};

const text = BRAND.deleteAccount;

/** 처리 중이 아닐 때만 Esc 로 닫기. 맨 위에 뜨는 창이라 다른 창보다 먼저 듣습니다(capture) */
function useEscape(enabled: boolean, onClose: () => void) {
  useEffect(() => {
    if (!enabled) return;
    function onKeyDown(event: KeyboardEvent) {
      if (claimEscape(event)) onClose();
    }
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [enabled, onClose]);
}

export function DeleteAccountDialog({ working, error, onConfirm, onClose, confirmText = text.confirm }: Props) {
  useEscape(!working, onClose);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-soil-900/40 p-4">
      {/* 바깥을 누르면 닫힘 */}
      <button type="button" aria-label={text.cancel} onClick={() => !working && onClose()} className="absolute inset-0 cursor-default" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        aria-describedby="delete-account-body"
        className="felt-pop stitch-soil animate-slide-up relative w-full max-w-sm rounded-card bg-cream p-6 text-center"
      >
        <h2 id="delete-account-title" className="font-display text-title text-soil-900">
          {text.title}
        </h2>
        <p id="delete-account-body" className="mt-2 text-body text-soil-700">
          {text.body}
        </p>
        <p className="mt-2 text-caption text-soil-600">{text.reauth}</p>
        {error && (
          <p role="alert" className="mt-3 text-caption text-error">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onClose} disabled={Boolean(working)} className={`${secondaryButton} flex-1 disabled:opacity-60`}>
            {text.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={Boolean(working)}
            className="felt inline-flex h-11 flex-1 items-center justify-center rounded-pill bg-error px-5 font-display text-body text-white transition-transform active:scale-95 disabled:opacity-60"
          >
            {working ?? confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 탈퇴를 마친 뒤 한 번 보여 주는 안내. 구글 연결을 끊지 못했으면 직접 끊는 곳을 알려 줍니다 */
export function DeleteAccountDone({ googleDisconnected, onClose }: { googleDisconnected: boolean; onClose: () => void }) {
  useEscape(true, onClose);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-soil-900/40 p-4">
      <button type="button" aria-label={text.doneClose} onClick={onClose} className="absolute inset-0 cursor-default" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-done-title"
        className="felt-pop stitch-soil animate-slide-up relative w-full max-w-sm rounded-card bg-cream p-6 text-center"
      >
        <h2 id="delete-done-title" className="font-display text-title text-soil-900">
          {text.doneTitle}
        </h2>
        <p className="mt-2 text-body text-soil-700">{googleDisconnected ? text.doneBody : text.doneNoGoogle}</p>
        <button type="button" onClick={onClose} className={`${primaryButton} mt-6 w-full`}>
          {text.doneClose}
        </button>
      </div>
    </div>
  );
}
