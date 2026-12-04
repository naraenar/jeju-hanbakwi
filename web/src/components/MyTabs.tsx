"use client";

// 이 파일이 하는 일: 마이페이지 탭 세 개 — 계정 설정 · 완등한 오름 관리 · 리뷰 관리.
// 넓은 화면: 왼쪽 위 "마이페이지" 밑에 세로 탭, 오른쪽에 지금 탭 이름(부제목)과 그 내용. 휴대폰은 위아래로 쌓고 탭은 가로로.
// 목록 둘은 처음 열 때 한꺼번에 불러오고(useMyLists), 계정 설정은 MyPage 가 넘겨 준 카드들을 그대로 보여 줍니다.
import { useState } from "react";
import { useMyLists } from "@/hooks/useMyLists";
import { BRAND } from "@/lib/brand";
import { LoadError } from "./LoadStates";
import { MyReviewList } from "./MyReviewList";
import { MySummitList } from "./MySummitList";
import { chip } from "./ui";

const text = BRAND.myPage;
type Tab = "summits" | "reviews" | "profile";

export function MyTabs({ token, owner, profile }: { token: string; owner: string; profile: React.ReactNode }) {
  const [tab, setTab] = useState<Tab>("profile");
  const lists = useMyLists(token, owner);

  const tabs: { id: Tab; label: string }[] = [
    { id: "profile", label: text.tabProfile },
    { id: "summits", label: text.tabSummits },
    { id: "reviews", label: text.tabReviews },
  ];
  const current = tabs.find((t) => t.id === tab)!;

  let list: React.ReactNode = null;
  if (tab !== "profile") {
    if (lists.status === "loading") {
      list = (
        <p aria-busy="true" className="animate-pulse py-6 text-center text-body text-soil-600">
          {text.listLoading}
        </p>
      );
    } else if (lists.status === "error") {
      list = <LoadError message={lists.error ?? ""} onRetry={lists.retry} />;
    } else if (lists.data && tab === "summits") {
      const reviewed = new Set(lists.data.reviews.map((r) => r.oreumId));
      list = <MySummitList summits={lists.data.summits} reviewed={reviewed} busy={lists.busy} onCancel={lists.cancelSummit} />;
    } else if (lists.data) {
      list = <MyReviewList reviews={lists.data.reviews} busy={lists.busy} onSave={lists.saveReview} onRemove={lists.removeReview} />;
    }
  }

  return (
    // 휴대폰은 좁아서 왼쪽 세로 탭을 두면 내용 칸이 너무 좁아져, md 이상에서만 왼쪽 · 오른쪽으로 나눕니다
    <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
      <nav className="md:w-48 md:shrink-0">
        <h1 className="text-center font-display text-display-sm text-soil-900 md:text-left">{text.title}</h1>
        <div role="tablist" aria-label={text.title} className="mt-4 flex flex-wrap justify-center gap-2 md:mt-5 md:flex-col">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`${chip(tab === t.id)} md:py-2.5`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>
      {/* 탭 이름은 부제목: 제목(display-sm)보다 한 단계 작게(title), 높이는 제목 밑 탭 줄과 맞춥니다.
          md:pt = 제목 한 줄 높이(display-sm 줄 높이 2.125rem) + 탭 줄 위 여백(mt-5, 1.25rem) */}
      <div role="tabpanel" aria-label={current.label} className="min-w-0 flex-1 md:pt-[3.375rem]">
        <h2 className="mb-4 font-display text-title text-soil-900">{current.label}</h2>
        {tab === "profile" ? (
          profile
        ) : lists.status === "error" ? (
          list
        ) : (
          <section className="felt stitch-soil rounded-card bg-white p-5 sm:p-6">{list}</section>
        )}
      </div>
    </div>
  );
}
