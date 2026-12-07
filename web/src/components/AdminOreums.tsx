"use client";

// 이 파일이 하는 일: 관리자 화면의 "오름 정보 편집" 칸 — 찾기 · 숨긴 것만 보기 · 새 오름 · 줄마다 고치기와 숨기기 · 15개씩 쪽 넘기기.
// 고치는 동안에는 목록 자리에 AdminOreumForm 을 보여 줍니다. 상태와 저장은 hooks/useAdminOreums.ts.
// 오름은 지우지 않고 숨깁니다(완등 · 리뷰 기록을 지키려고 — 서버도 지우는 주소가 없음).
import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Pencil, Plus, RotateCw, Search } from "lucide-react";
import { useAdminOreums } from "@/hooks/useAdminOreums";
import { emptyOreumForm, filterAdminOreums, oreumToForm, pageNumbers, pageOf, type AdminOreum, type OreumInputBody } from "@/lib/admin-oreum";
import { BRAND } from "@/lib/brand";
import { AdminOreumForm } from "./AdminOreumForm";
import { chip, primaryButton, secondaryButton } from "./ui";

const text = BRAND.admin.oreums;

/** 고치는 중인 오름: 새 오름이면 "new" */
type Editing = AdminOreum | "new" | null;

export function AdminOreums({ token }: { token: string }) {
  const oreums = useAdminOreums(token);
  const [query, setQuery] = useState("");
  const [onlyHidden, setOnlyHidden] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);
  const [asking, setAsking] = useState<number | null>(null);
  const [rowError, setRowError] = useState<{ id: number; message: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => filterAdminOreums(oreums.items, query, onlyHidden), [oreums.items, query, onlyHidden]);
  // 찾기 · 숨기기로 목록이 줄면 pageOf 가 쪽 번호를 끝에 맞춥니다
  const paged = pageOf(shown, page);

  // 아래쪽 쪽 넘기기를 누르면 새 쪽의 첫 줄부터 보이게 칸 맨 위로 올립니다
  function goTo(n: number) {
    setPage(n);
    topRef.current?.scrollIntoView({ block: "start" });
  }

  async function save(input: OreumInputBody) {
    const result = await oreums.save(editing === "new" || editing === null ? null : editing.id, input);
    if ("error" in result) return result.error;
    setEditing(null);
    // 방금 저장한 오름을 찾아 둔 채로 목록에 돌아갑니다
    setQuery(String(result.saved.id));
    setOnlyHidden(false);
    setPage(1);
    setNotice(text.saved);
    return null;
  }

  async function toggle(oreum: AdminOreum) {
    const failed = await oreums.setHidden(oreum.id, !oreum.hidden);
    setRowError(failed ? { id: oreum.id, message: failed } : null);
    if (!failed) setAsking(null);
  }

  if (editing !== null) {
    return (
      <AdminOreumForm
        title={editing === "new" ? text.formNew : text.formEdit(editing.name, editing.id)}
        initial={editing === "new" ? emptyOreumForm() : oreumToForm(editing)}
        busy={oreums.busy}
        onSave={save}
        onCancel={() => setEditing(null)}
      />
    );
  }

  let list: React.ReactNode;
  if (oreums.status === "loading") {
    list = (
      <p aria-busy="true" className="animate-pulse rounded-card bg-soil-100 p-4 text-center text-caption text-soil-600">
        {text.loading}
      </p>
    );
  } else if (oreums.status === "error") {
    list = (
      <div className="space-y-2 rounded-card bg-soil-100 p-4 text-center">
        <p role="alert" className="text-caption text-error">{oreums.error}</p>
        <button type="button" onClick={oreums.retry} className={`${secondaryButton} h-10 text-caption`}>
          <RotateCw size={14} aria-hidden="true" />
          {BRAND.admin.retry}
        </button>
      </div>
    );
  } else if (shown.length === 0) {
    list = <p className="rounded-card bg-soil-100 p-4 text-center text-caption text-soil-600">{text.empty}</p>;
  } else {
    list = (
      // 한 번에 360여 곳이 보이면 부담스러워 15개씩 쪽으로 나눕니다(아래 쪽 넘기기)
      <ul className="space-y-2">
        {paged.items.map((o) => (
          <li key={o.id} className={`group rounded-card px-4 py-2 ${o.hidden ? "bg-soil-200/60" : "bg-soil-100"}`}>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <p className={`truncate text-body ${o.hidden ? "text-soil-600" : "text-soil-900"}`}>
                  {o.name}
                  {o.hidden && <span className="ml-2 rounded-pill bg-soil-700 px-2 py-0.5 text-caption text-white">{text.hiddenBadge}</span>}
                </p>
                <p className="truncate text-caption text-soil-500">
                  {o.id}번 · {o.region}
                </p>
              </div>
              {/* 고치기 · 숨기기는 마우스를 올린 줄에만 (줄마다 다 보이면 목록이 복잡해서).
                  키보드로 버튼에 오면(focus-within) · 마우스가 없는 터치 화면(hover:none)에서는 늘 보입니다.
                  자리는 그대로 두고 투명하게만 해서, 버튼이 나타날 때 글자가 밀리지 않게 */}
              <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
                <button
                  type="button"
                  onClick={() => {
                    setNotice(null);
                    setEditing(o);
                  }}
                  aria-label={`${o.name} ${text.edit}`}
                  className="flex shrink-0 items-center gap-1 rounded-pill px-3 py-1 font-display text-caption text-soil-800 hover:bg-white"
                >
                  <Pencil size={14} aria-hidden="true" />
                  {text.edit}
                </button>
                {o.hidden ? (
                  <button
                    type="button"
                    onClick={() => void toggle(o)}
                    disabled={oreums.busy}
                    aria-label={`${o.name} ${text.restore}`}
                    className="flex shrink-0 items-center gap-1 rounded-pill px-3 py-1 font-display text-caption text-green-800 hover:bg-white disabled:opacity-60"
                  >
                    <Eye size={14} aria-hidden="true" />
                    {text.restore}
                  </button>
                ) : (
                  asking !== o.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setRowError(null);
                        setAsking(o.id);
                      }}
                      aria-label={`${o.name} ${text.hide}`}
                      className="flex shrink-0 items-center gap-1 rounded-pill px-3 py-1 font-display text-caption text-error hover:bg-white"
                    >
                      <EyeOff size={14} aria-hidden="true" />
                      {text.hide}
                    </button>
                  )
                )}
              </div>
            </div>
            {asking === o.id && (
              <div className="mt-2 space-y-2">
                <p className="text-caption text-soil-800">{text.hideAsk(o.name)}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAsking(null)} disabled={oreums.busy} className={`${secondaryButton} h-10 flex-1 text-caption`}>
                    {BRAND.review.removeNo}
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggle(o)}
                    disabled={oreums.busy}
                    className="h-10 flex-1 rounded-pill bg-error font-display text-caption text-white hover:opacity-90 disabled:opacity-60"
                  >
                    {text.hide}
                  </button>
                </div>
              </div>
            )}
            {rowError?.id === o.id && (
              <p role="alert" className="mt-1 text-caption text-error">
                {rowError.message}
              </p>
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    // scroll-mt: 맨 위로 올릴 때 붙박이 머리글(64px)에 가리지 않게
    <div ref={topRef} className="scroll-mt-24 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-card-title text-soil-900">{text.title}</h2>
          <p className="mt-1 text-caption text-soil-600">{text.help}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setEditing("new");
          }}
          disabled={oreums.status !== "ready"}
          className={`${primaryButton} h-10 shrink-0 px-4 text-caption disabled:opacity-50`}
        >
          <Plus size={16} aria-hidden="true" />
          {text.add}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soil-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setNotice(null);
              setPage(1);
            }}
            placeholder={text.search}
            aria-label={text.search}
            className="h-11 w-full rounded-pill border-2 border-soil-200 bg-white pl-10 pr-4 text-body text-soil-900 outline-none focus:border-green-500"
          />
        </div>
        <button type="button" aria-pressed={onlyHidden} onClick={() => {
            setOnlyHidden((v) => !v);
            setPage(1);
          }} className={chip(onlyHidden)}>
          {text.onlyHidden}
        </button>
        {oreums.status === "ready" && (
          <span className="shrink-0 text-caption text-soil-600">{text.count(shown.length, oreums.items.length)}</span>
        )}
      </div>
      {notice && (
        <p role="status" className="text-caption text-green-800">
          {notice}
        </p>
      )}
      {list}
      {oreums.status === "ready" && paged.pages > 1 && (
        <nav aria-label={text.title} className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
          <button
            type="button"
            onClick={() => goTo(paged.page - 1)}
            disabled={paged.page === 1}
            className={`${secondaryButton} h-10 px-3 text-caption disabled:opacity-40`}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            {text.pagePrev}
          </button>
          {pageNumbers(paged.page, paged.pages).map((n, i) =>
            n === "…" ? (
              <span key={`gap${i}`} aria-hidden="true" className="px-1 text-caption text-soil-500">
                …
              </span>
            ) : (
            <button
              key={n}
              type="button"
              onClick={() => goTo(n)}
              aria-label={text.pageLabel(n)}
              aria-current={n === paged.page ? "page" : undefined}
              className={`${chip(n === paged.page)} min-w-10 justify-center tabular-nums`}
            >
              {n}
            </button>
            ),
          )}
          <button
            type="button"
            onClick={() => goTo(paged.page + 1)}
            disabled={paged.page === paged.pages}
            className={`${secondaryButton} h-10 px-3 text-caption disabled:opacity-40`}
          >
            {text.pageNext}
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
