"use client";

// 이 파일이 하는 일: 관리자 화면의 "지도 추천 오름 편집" 칸 — 추천 목록(그림 · 제목 · 오름), 새 추천, 고치기, 지우기(한 번 더 물음).
// 고치는 동안에는 목록 자리에 AdminMapSpotForm 을 보여 줍니다. 상태와 저장은 hooks/useAdminMapSpots.ts.
import { useState } from "react";
import { Pencil, Plus, RotateCw, Trash2 } from "lucide-react";
import { useAdminMapSpots } from "@/hooks/useAdminMapSpots";
import type { MapSpotInput } from "@/lib/api";
import { BRAND } from "@/lib/brand";
import { ART_LABEL, type MapSpot } from "@/lib/map-spots";
import { AdminMapSpotForm } from "./AdminMapSpotForm";
import { MapSpotArt, SPOT_SKY } from "./MapSpotArt";
import { primaryButton, secondaryButton } from "./ui";

const text = BRAND.admin.mapSpots;

const EMPTY: MapSpotInput = { art: "grass", oreumId: 0, tag: "", title: "", body: "", tip: "" };

export function AdminMapSpots({ token }: { token: string }) {
  const state = useAdminMapSpots(token);
  const [editing, setEditing] = useState<MapSpot | "new" | null>(null);
  const [asking, setAsking] = useState<number | null>(null);
  const [rowError, setRowError] = useState<{ id: number; message: string } | null>(null);

  const nameOf = (oreumId: number) => state.oreums.find((o) => o.id === oreumId)?.name ?? `${oreumId}번 오름`;

  if (editing !== null) {
    const id = editing === "new" ? null : editing.id;
    return (
      <AdminMapSpotForm
        title={editing === "new" ? text.formNew : text.formEdit}
        initial={editing === "new" ? EMPTY : editing}
        oreums={state.oreums}
        planeTaken={state.spots.some((s) => s.art === "plane" && s.id !== id)}
        busy={state.busy}
        onSave={async (input) => {
          const failed = await state.save(id, input);
          if (!failed) setEditing(null);
          return failed;
        }}
        onDraft={state.draft}
        onCancel={() => setEditing(null)}
      />
    );
  }

  async function remove(id: number) {
    const failed = await state.remove(id);
    setRowError(failed ? { id, message: failed } : null);
    if (!failed) setAsking(null);
  }

  let list: React.ReactNode;
  if (state.status === "loading") {
    list = (
      <p aria-busy="true" className="animate-pulse rounded-card bg-soil-100 p-4 text-center text-caption text-soil-600">
        {text.loading}
      </p>
    );
  } else if (state.status === "error") {
    list = (
      <div className="space-y-2 rounded-card bg-soil-100 p-4 text-center">
        <p role="alert" className="text-caption text-error">{state.error}</p>
        <button type="button" onClick={state.retry} className={`${secondaryButton} h-10 text-caption`}>
          <RotateCw size={14} aria-hidden="true" />
          {BRAND.admin.retry}
        </button>
      </div>
    );
  } else if (state.spots.length === 0) {
    list = <p className="rounded-card bg-soil-100 p-4 text-center text-caption text-soil-600">{text.empty}</p>;
  } else {
    list = (
      <ul className="space-y-2">
        {state.spots.map((spot) => (
          <li key={spot.id} className="rounded-card bg-soil-100 px-3 py-2">
            <div className="flex items-center gap-3">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${SPOT_SKY[spot.art]}`} title={ART_LABEL[spot.art]}>
                <svg viewBox="-30 -30 60 60" className="h-7 w-7 overflow-visible" aria-hidden="true">
                  <MapSpotArt art={spot.art} />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-body text-soil-900">{spot.title}</p>
                <p className="truncate text-caption text-soil-500">
                  {ART_LABEL[spot.art]} · {nameOf(spot.oreumId)} · {spot.tag}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(spot)}
                aria-label={`${spot.title} ${text.edit}`}
                className="flex shrink-0 items-center gap-1 rounded-pill px-3 py-1 font-display text-caption text-soil-800 hover:bg-white"
              >
                <Pencil size={14} aria-hidden="true" />
                {text.edit}
              </button>
              {asking !== spot.id && (
                <button
                  type="button"
                  onClick={() => {
                    setRowError(null);
                    setAsking(spot.id);
                  }}
                  aria-label={`${spot.title} ${text.remove}`}
                  className="flex shrink-0 items-center gap-1 rounded-pill px-3 py-1 font-display text-caption text-error hover:bg-white"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  {text.remove}
                </button>
              )}
            </div>
            {asking === spot.id && (
              <div className="mt-2 space-y-2">
                <p className="text-caption text-soil-800">{text.removeAsk(spot.title)}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAsking(null)} disabled={state.busy} className={`${secondaryButton} h-10 flex-1 text-caption`}>
                    {BRAND.review.removeNo}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(spot.id)}
                    disabled={state.busy}
                    className="h-10 flex-1 rounded-pill bg-error font-display text-caption text-white hover:opacity-90 disabled:opacity-60"
                  >
                    {text.remove}
                  </button>
                </div>
              </div>
            )}
            {rowError?.id === spot.id && (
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
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-card-title text-soil-900">{text.title}</h2>
          <p className="mt-1 text-caption text-soil-600">{text.help}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing("new")}
          disabled={state.status !== "ready"}
          className={`${primaryButton} h-10 shrink-0 px-4 text-caption disabled:opacity-50`}
        >
          <Plus size={16} aria-hidden="true" />
          {text.add}
        </button>
      </div>
      {list}
    </div>
  );
}
