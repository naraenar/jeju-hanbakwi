// 오름 검색바 + 결과 목록 (F3). 상태는 hooks/useOreumSearch 가 갖고, 여기서는 그리기만 합니다.
import { Clock, MapPinOff, Search, X } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { Oreum } from "@/lib/oreum";
import type { useOreumSearch } from "@/hooks/useOreumSearch";
import { DifficultyBadge } from "./DifficultyBadge";
import { LoadError } from "./LoadStates";
import { OreumArt } from "./OreumArt";
import { OreumMark } from "./OreumLogo";
import { chip } from "./ui";

const EXAMPLES = ["애월", "성산", "새별"];

type Props = {
  search: ReturnType<typeof useOreumSearch>;
  onOpen: (oreum: Oreum) => void;
  /** 서버에서 오름을 받는 상태 (주소 끝 ?preview=loading / error 로 억지로 볼 수도 있음) */
  status: "loading" | "ready" | "error";
  onRetry: () => void;
};

export function SearchSection({ search, onOpen, status, onRetry }: Props) {
  // 검색어를 넣었을 때만 목록 자리를 그립니다. (불러오는 중 · 오류도 검색했을 때만 — 지도에서 이미 알려 줍니다)
  const showList = search.submitted !== null;

  return (
    <section aria-label="오름 검색" className="mx-auto max-w-[760px] space-y-4">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          search.submit();
        }}
        className="felt flex items-center gap-2 rounded-pill border-[3px] border-green-300 bg-white py-1.5 pl-5 pr-1.5 focus-within:border-green-600"
      >
        <Search size={20} strokeWidth={2.5} className="shrink-0 text-soil-500" aria-hidden="true" />
        <input
          type="search"
          value={search.text}
          onChange={(e) => search.setText(e.target.value)}
          placeholder={BRAND.searchPlaceholder}
          aria-label="오름 이름이나 지역"
          aria-invalid={search.needsText}
          className="min-w-0 flex-1 bg-transparent py-2 text-body text-soil-900 outline-none focus-visible:outline-none placeholder:text-soil-500 [&::-webkit-search-cancel-button]:hidden"
        />
        {search.text && (
          <button type="button" onClick={search.clear} aria-label="검색어 지우기" className="flex size-9 items-center justify-center rounded-full text-soil-600 hover:bg-soil-100">
            <X size={18} strokeWidth={2.5} />
          </button>
        )}
        <button type="submit" className="felt stitch stitch-sm h-11 shrink-0 rounded-pill bg-green-500 px-5 font-display text-body text-soil-900 hover:bg-green-400">
          검색
        </button>
      </form>

      {search.needsText && <p className="px-5 text-caption text-error">오름 이름이나 지역을 입력해 주세요.</p>}

      {showList && (
        <div aria-live="polite">
          {status === "loading" ? (
            <ul aria-label="오름을 불러오는 중" aria-busy="true" className="space-y-3">
              {[0, 1, 2].map((i) => (
                <li key={i} className="felt flex animate-pulse items-center gap-4 rounded-card bg-white p-3">
                  <div className="size-16 rounded-photo bg-soil-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 rounded-pill bg-soil-200" />
                    <div className="h-3 w-1/4 rounded-pill bg-soil-200" />
                  </div>
                </li>
              ))}
            </ul>
          ) : status === "error" ? (
            <LoadError message="서버가 켜져 있는지 확인한 뒤 다시 시도해 주세요." onRetry={onRetry} />
          ) : search.results.length === 0 ? (
            <div className="felt stitch-soil flex flex-col items-center gap-3 rounded-card bg-soil-100 p-8 text-center">
              <OreumMark size={56} />
              <p className="font-display text-card-title text-soil-900">&lsquo;{search.submitted}&rsquo;에 맞는 오름이 없어요</p>
              <div className="flex gap-2">
                {EXAMPLES.map((word) => (
                  <button key={word} type="button" onClick={() => search.submit(word)} className={chip(false)}>
                    {word}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <p className="mb-2 px-2 font-display text-caption text-soil-700">
                &lsquo;{search.submitted}&rsquo; 오름 {search.results.length}곳
              </p>
              <ul className="space-y-3">
                {search.results.map((oreum) => (
                  <li key={oreum.id}>
                    <button
                      type="button"
                      onClick={() => onOpen(oreum)}
                      className="felt flex w-full items-center gap-4 rounded-card bg-white p-3 pr-5 text-left transition-transform hover:-translate-y-0.5 hover:bg-green-100"
                    >
                      <OreumArt oreum={oreum} className="size-16 shrink-0 rounded-photo" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-card-title text-soil-900">{oreum.name}</span>
                        <span className="flex items-center gap-1 text-caption text-soil-600">
                          {oreum.region}
                          {oreum.lat === null && (
                            <span className="inline-flex items-center gap-0.5 text-soil-500">
                              · <MapPinOff size={12} strokeWidth={2.25} aria-hidden="true" /> 지도 위치 없음
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        <DifficultyBadge oreum={oreum} />
                        <span className="flex items-center gap-1 text-caption text-soil-600">
                          <Clock size={12} strokeWidth={2.25} aria-hidden="true" />
                          {oreum.minutes}분
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
