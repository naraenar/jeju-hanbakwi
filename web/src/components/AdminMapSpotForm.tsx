"use client";

// 이 파일이 하는 일: 지도 추천 한 개를 넣거나 고치는 칸 — 그림 고르기(미리 그려 둔 네 가지), 오름 고르기, 문구 네 칸,
// "AI 초안 만들기"(서버가 Gemini 로 문구만 씀 · 저장은 하지 않음). 저장은 부모(AdminMapSpots)가 넘긴 onSave 가 합니다.
import { useMemo, useState } from "react";
import { Save, Sparkles } from "lucide-react";
import type { MapSpotInput } from "@/lib/api";
import type { AdminOreum } from "@/lib/admin-oreum";
import { BRAND } from "@/lib/brand";
import { ART_LABEL, MAP_SPOT_ARTS, SPOT_TEXT_LIMITS, spotTextError, type MapSpotArt as Art, type SpotTextKey } from "@/lib/map-spots";
import { MapSpotArt, SPOT_SKY } from "./MapSpotArt";
import { primaryButton, secondaryButton } from "./ui";

const text = BRAND.admin.mapSpots;
const input = "w-full rounded-pill border-2 border-soil-200 bg-white px-4 h-11 text-body text-soil-900 outline-none focus:border-green-500";
const LABEL: Record<SpotTextKey, string> = { tag: text.tag, title: text.headline, body: text.body, tip: text.tip };

type Props = {
  title: string;
  initial: MapSpotInput;
  oreums: AdminOreum[];
  /** 다른 추천이 이미 비행기를 쓰고 있으면 true (비행기는 하나만) */
  planeTaken: boolean;
  busy: boolean;
  onSave: (input: MapSpotInput) => Promise<string | null>;
  onDraft: (art: Art, oreumId: number) => Promise<{ text: Record<SpotTextKey, string> } | { error: string }>;
  onCancel: () => void;
};

export function AdminMapSpotForm({ title, initial, oreums, planeTaken, busy, onSave, onDraft, onCancel }: Props) {
  const [spot, setSpot] = useState(initial);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  // 찾는 말에 맞는 오름만 고르기 칸에 둡니다(368곳은 너무 길어서). 지금 고른 오름은 늘 남깁니다
  const choices = useMemo(() => {
    const q = search.replace(/\s/g, "");
    return oreums.filter((o) => o.id === spot.oreumId || !q || o.name.replace(/\s/g, "").includes(q));
  }, [oreums, search, spot.oreumId]);
  const picked = oreums.find((o) => o.id === spot.oreumId) ?? null;

  function change(next: Partial<MapSpotInput>) {
    setSpot((old) => ({ ...old, ...next }));
    setError(null);
  }

  async function draft() {
    if (!picked) {
      setError(text.draftNeedOreum);
      return;
    }
    const result = await onDraft(spot.art, picked.id);
    if ("error" in result) setError(result.error);
    else change(result.text);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!picked) {
      setError(text.oreumPick);
      return;
    }
    const wrong = spotTextError(spot);
    if (wrong) {
      setError(wrong);
      return;
    }
    setError(await onSave({ ...spot, tag: spot.tag.trim(), title: spot.title.trim(), body: spot.body.trim(), tip: spot.tip.trim() }));
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h3 className="font-display text-body text-soil-900">{title}</h3>

      <fieldset className="space-y-2">
        <legend className="text-caption text-soil-800">{text.art}</legend>
        <div className="flex flex-wrap gap-2">
          {MAP_SPOT_ARTS.map((art) => {
            const blocked = art === "plane" && planeTaken;
            const on = spot.art === art;
            return (
              <button
                key={art}
                type="button"
                aria-pressed={on}
                disabled={blocked}
                title={blocked ? text.planeTaken : undefined}
                onClick={() => change({ art })}
                className={`flex items-center gap-2 rounded-pill border-2 py-1 pl-1 pr-3 text-body transition-colors disabled:opacity-40 ${
                  on ? "border-green-600 bg-green-100 text-soil-900" : "border-soil-200 bg-white text-soil-700 hover:border-soil-300"
                }`}
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${SPOT_SKY[art]}`} aria-hidden="true">
                  <svg viewBox="-30 -30 60 60" className="h-6 w-6 overflow-visible">
                    <MapSpotArt art={art} />
                  </svg>
                </span>
                {ART_LABEL[art]}
              </button>
            );
          })}
        </div>
        {planeTaken && <p className="text-caption text-soil-500">{text.planeTaken}</p>}
      </fieldset>

      <div className="space-y-1">
        <label htmlFor="spot-oreum" className="text-caption text-soil-800">
          {text.oreum}
        </label>
        <div className="grid gap-2 sm:grid-cols-2">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={text.oreumSearch} aria-label={text.oreumSearch} className={input} />
          <select id="spot-oreum" value={spot.oreumId || ""} onChange={(e) => change({ oreumId: Number(e.target.value) })} className={input}>
            <option value="" disabled>
              {text.oreumPick}
            </option>
            {choices.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} · {o.region} ({o.id}번)
              </option>
            ))}
          </select>
        </div>
        {picked && picked.lat === null && spot.art !== "plane" && <p className="text-caption text-soil-700">{text.noLocation}</p>}
      </div>

      <div className="space-y-2 rounded-card bg-soil-100 p-3">
        <button type="button" onClick={() => void draft()} disabled={busy} className={`${secondaryButton} h-10 text-caption disabled:opacity-60`}>
          <Sparkles size={16} aria-hidden="true" />
          {busy ? text.drafting : text.draft}
        </button>
        <p className="text-caption text-soil-600">{text.draftHelp}</p>
      </div>

      {(Object.keys(SPOT_TEXT_LIMITS) as SpotTextKey[]).map((key) => {
        const id = `spot-${key}`;
        const length = spot[key].trim().length;
        const over = length > SPOT_TEXT_LIMITS[key];
        return (
          <div key={key} className="space-y-1">
            <div className="flex items-baseline justify-between">
              <label htmlFor={id} className="text-caption text-soil-800">
                {LABEL[key]}
              </label>
              <span className={`text-caption tabular-nums ${over ? "text-error" : "text-soil-500"}`}>
                {length} / {SPOT_TEXT_LIMITS[key]}
              </span>
            </div>
            {key === "body" ? (
              <textarea
                id={id}
                rows={3}
                value={spot.body}
                onChange={(e) => change({ body: e.target.value })}
                className="w-full rounded-card border-2 border-soil-200 bg-white px-4 py-2 text-body text-soil-900 outline-none focus:border-green-500"
              />
            ) : (
              <input id={id} value={spot[key]} onChange={(e) => change({ [key]: e.target.value })} className={input} />
            )}
          </div>
        );
      })}

      {error && (
        <p role="alert" className="text-caption text-error">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} disabled={busy} className={`${secondaryButton} h-11 flex-1 text-body`}>
          {text.cancel}
        </button>
        <button type="submit" disabled={busy} className={`${primaryButton} h-11 flex-1 text-body disabled:opacity-60`}>
          <Save size={18} aria-hidden="true" />
          {busy ? text.saving : text.save}
        </button>
      </div>
    </form>
  );
}
