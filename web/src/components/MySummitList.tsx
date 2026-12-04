// 이 파일이 하는 일: 마이페이지 "완등한 오름" 탭 — 최근에 완등한 순으로 이름 · 지역 · 완등한 날.
import { Flag } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { WithOreum } from "@/lib/my-lists";
import { summitDateText, type Summit } from "@/lib/summits";

export function MySummitList({ summits }: { summits: WithOreum<Summit>[] }) {
  if (summits.length === 0) return <p className="py-6 text-center text-body text-soil-600">{BRAND.myPage.summitsEmpty}</p>;
  return (
    <ul className="divide-y divide-soil-100">
      {summits.map((s) => (
        <li key={s.oreumId} className="flex items-center gap-3 py-3">
          {/* 지도 깃발과 같은 붉은 깃발 */}
          <Flag size={18} strokeWidth={2.25} className="shrink-0 text-error" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-body text-soil-900">{s.oreumName}</p>
            {s.region && <p className="truncate text-caption text-soil-600">{s.region}</p>}
          </div>
          <p className="shrink-0 text-caption text-soil-700">{summitDateText(s.createdAt, true)}</p>
        </li>
      ))}
    </ul>
  );
}
