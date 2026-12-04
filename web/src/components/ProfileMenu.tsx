"use client";

// 이 파일이 하는 일: 로그인한 뒤 머리글 오른쪽의 프로필 버튼과, 누르면 아래로 펼쳐지는 메뉴(이메일 · 로그아웃 · 탈퇴하기).
// 메뉴 밖을 누르거나 Esc 를 누르면 닫힙니다. 머리글을 깔끔하게 두려고 로그아웃을 메뉴 안으로 넣었습니다.
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserX } from "lucide-react";
import { shortName } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { DeleteAccountDialog } from "./DeleteAccountDialog";
import type { ProfileIconId } from "@/lib/profile";
import { ProfileIcon } from "./ProfileIcon";

type Props = {
  email: string;
  icon: ProfileIconId;
  onSignOut: () => void;
  /** 탈퇴 1단계(확인 창에서 누른 뒤 구글로 떠나기). 떠나지 못하면 보여 줄 문구, 떠나면 null */
  onDeleteAccount: () => Promise<string | null>;
};

export function ProfileMenu({ email, icon, onSignOut, onDeleteAccount }: Props) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  async function startDelete() {
    setLeaving(true);
    setDeleteError(null);
    const message = await onDeleteAccount();
    // 성공하면 구글 화면으로 넘어가므로, 떠나지 못했을 때만 되돌립니다.
    if (message) {
      setDeleteError(message);
      setLeaving(false);
    }
  }

  function closeDialog() {
    setConfirming(false);
    setDeleteError(null);
  }

  // 열려 있을 때만 바깥 누르기 · Esc 를 듣습니다.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${shortName(email)}님 프로필 메뉴`}
        className="flex items-center gap-1.5 rounded-pill py-1 pl-1 pr-2 transition-colors hover:bg-soil-100"
      >
        <ProfileIcon icon={icon} size={36} />
        <span className="hidden max-w-[12rem] truncate text-body text-soil-800 sm:inline">{shortName(email)}님</span>
        <ChevronDown size={16} aria-hidden="true" className={`text-soil-600 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="felt-pop stitch-soil absolute right-0 top-full z-40 mt-2 w-56 rounded-card bg-cream p-2"
        >
          <p className="truncate px-3 py-2 text-caption text-soil-600" title={email}>
            {email}
          </p>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className="flex w-full items-center gap-2 rounded-pill px-3 py-2 text-left font-display text-body text-soil-800 hover:bg-soil-100"
          >
            <LogOut size={18} aria-hidden="true" />
            로그아웃
          </button>
          {/* 되돌릴 수 없는 일이라 붉은 글자로 구분하고, 누르면 확인 창을 한 번 더 띄웁니다 */}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setConfirming(true);
            }}
            className="flex w-full items-center gap-2 rounded-pill px-3 py-2 text-left font-display text-body text-error hover:bg-soil-100"
          >
            <UserX size={18} aria-hidden="true" />
            {BRAND.deleteAccount.menu}
          </button>
        </div>
      )}
      {confirming && (
        <DeleteAccountDialog
          working={leaving ? BRAND.deleteAccount.leaving : null}
          error={deleteError}
          onConfirm={startDelete}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
