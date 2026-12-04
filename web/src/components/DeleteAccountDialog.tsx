"use client";

// 이 파일이 하는 일: "탈퇴하기"를 눌렀을 때 한 번 더 묻는 확인 창.
// 되돌릴 수 없는 일이라 실수로 누르지 않게 붉은 버튼을 따로 한 번 더 눌러야 합니다.
// 실패하면 창을 닫지 않고 문구를 보여 줍니다(로그인 상태도 그대로).
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";
import { secondaryButton } from "./ui";

type Props = {
  /** 탈퇴 실행. 실패하면 보여 줄 문구, 성공하면 null (성공하면 로그아웃되어 창도 사라집니다) */
  onConfirm: () => Promise<string | null>;
  onClose: () => void;
};

export function DeleteAccountDialog({ onConfirm, onClose }: Props) {
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const text = BRAND.deleteAccount;

  // Esc 로 닫기 (탈퇴하는 중에는 닫지 않음)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !working) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [working, onClose]);

  async function confirm() {
    setWorking(true);
    setError(null);
    const message = await onConfirm();
    if (message) {
      setError(message);
      setWorking(false);
    }
  }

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
        {error && (
          <p role="alert" className="mt-3 text-caption text-error">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onClose} disabled={working} className={`${secondaryButton} flex-1 disabled:opacity-60`}>
            {text.cancel}
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={working}
            className="felt inline-flex h-11 flex-1 items-center justify-center rounded-pill bg-error px-5 font-display text-body text-white transition-transform active:scale-95 disabled:opacity-60"
          >
            {working ? text.working : text.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
