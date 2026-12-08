"use client";

// 이 파일이 하는 일: 로그인한 뒤 머리글 오른쪽의 프로필 버튼과, 누르면 아래로 펼쳐지는 메뉴(닉네임 · 마이페이지 · 로그아웃).
// 메뉴 밖을 누르거나 Esc 를 누르면 닫힙니다. 탈퇴하기는 실수로 누르지 않게 마이페이지 맨 아래로 옮겼습니다.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { ProfileIconId } from "@/lib/profile";
import { ProfileIcon } from "./ProfileIcon";
import { claimEscape } from "@/lib/escape";

type Props = {
  /** 머리글에 보일 이름: 닉네임(아직 안 정했으면 brand 의 기본 이름). 구글 이메일은 보이지 않습니다 */
  name: string;
  icon: ProfileIconId;
  /** 관리자면 "관리자" 메뉴를 보여 줍니다 (서버 GET /me/admin 의 답) */
  isAdmin?: boolean;
  onSignOut: () => void;
};

const itemClass = "flex w-full items-center gap-2 rounded-pill px-3 py-2 text-left font-display text-body text-soil-800 hover:bg-soil-100";

export function ProfileMenu({ name, icon, isAdmin = false, onSignOut }: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // 열려 있을 때만 바깥 누르기 · Esc 를 듣습니다.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (claimEscape(event)) setOpen(false);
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
        aria-label={`${name}님 프로필 메뉴`}
        className="flex items-center gap-1.5 rounded-pill py-1 pl-1 pr-2 transition-colors hover:bg-soil-100"
      >
        <ProfileIcon icon={icon} size={36} />
        <span className="hidden max-w-[12rem] truncate text-body text-soil-800 sm:inline">{name}님</span>
        <ChevronDown size={16} aria-hidden="true" className={`text-soil-600 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div role="menu" className="felt-pop stitch-soil absolute right-0 top-full z-40 mt-2 w-56 rounded-card bg-cream p-2">
          <p className="truncate px-3 py-2 text-caption text-soil-600">{name}님</p>
          <Link href="/my" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
            <UserRound size={18} aria-hidden="true" />
            {BRAND.myPage.menu}
          </Link>
          {isAdmin && (
            <Link href="/admin" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
              <ShieldCheck size={18} aria-hidden="true" />
              {BRAND.admin.menu}
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className={itemClass}
          >
            <LogOut size={18} aria-hidden="true" />
            로그아웃
          </button>
        </div>
      )}
    </div>
  );
}
