"use client";

// 이 파일이 하는 일: 관리자 화면 탭 세 개 — 오름 정보 · 지도 추천 · 관리자 계정.
// 마이페이지(MyTabs)와 같은 모양: 넓은 화면은 왼쪽 위 "관리자" 밑에 세로 탭, 오른쪽에 그 탭의 카드. 휴대폰은 위아래로 쌓고 탭은 가로로.
// 탭을 바꿔도 세 카드는 화면에서 숨기기만(hidden) 합니다 — 쓰다 만 편집 칸이 지워지거나 목록을 다시 불러오지 않게.
import { useState } from "react";
import { BRAND } from "@/lib/brand";
import { AdminAccounts } from "./AdminAccounts";
import { AdminMapSpots } from "./AdminMapSpots";
import { AdminOreums } from "./AdminOreums";
import { chip } from "./ui";

const text = BRAND.admin;
type Tab = "oreums" | "mapSpots" | "accounts";

export function AdminTabs({ token, me }: { token: string; me: string }) {
  const [tab, setTab] = useState<Tab>("oreums");

  const tabs: { id: Tab; label: string; panel: React.ReactNode }[] = [
    { id: "oreums", label: text.tabOreums, panel: <AdminOreums token={token} /> },
    { id: "mapSpots", label: text.tabMapSpots, panel: <AdminMapSpots token={token} /> },
    { id: "accounts", label: text.tabAccounts, panel: <AdminAccounts token={token} me={me} /> },
  ];

  return (
    // 휴대폰은 좁아서 왼쪽 세로 탭을 두면 내용 칸이 너무 좁아져, md 이상에서만 왼쪽 · 오른쪽으로 나눕니다
    <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
      <nav className="md:w-48 md:shrink-0">
        <h1 className="text-center font-display text-display-sm text-soil-900 md:text-left">{text.title}</h1>
        <div role="tablist" aria-label={text.title} className="mt-4 flex flex-wrap justify-center gap-2 md:mt-5 md:flex-col">
          {tabs.map((t) => (
            <button
              key={t.id}
              id={`admin-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`admin-panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`${chip(tab === t.id)} md:py-2.5`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {/* 리뷰 지우기는 따로 탭이 없어서, 어디서 하는지 탭 밑에 짧게 알려 둡니다 */}
        <p className="mt-4 text-center text-caption text-soil-600 md:mt-6 md:text-left">{text.reviewsHint}</p>
      </nav>
      <div className="min-w-0 flex-1 md:pt-[3.375rem]">
        {tabs.map((t) => (
          <section
            key={t.id}
            id={`admin-panel-${t.id}`}
            role="tabpanel"
            aria-labelledby={`admin-tab-${t.id}`}
            hidden={tab !== t.id}
            className="felt stitch-soil rounded-card bg-white p-5 sm:p-6"
          >
            {t.panel}
          </section>
        ))}
      </div>
    </div>
  );
}
