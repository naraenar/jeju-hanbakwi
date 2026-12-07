"use client";

// 이 파일이 하는 일: 오름 한 곳을 넣거나 고치는 칸들. 값 바꾸기 · 확인은 lib/admin-oreum.ts,
// 저장은 부모(AdminOreums)가 넘긴 onSave 가 합니다. 서버가 돌려준 이유(422)를 칸 아래에 보여 줍니다.
import { useState } from "react";
import { Save } from "lucide-react";
import { AREAS, CITIES, changeCity, formToInput, type OreumForm, type OreumInputBody, type YesNo } from "@/lib/admin-oreum";
import { BRAND } from "@/lib/brand";
import type { Area } from "@/lib/oreum";
import { primaryButton, secondaryButton } from "./ui";

const text = BRAND.admin.oreums;
const f = text.fields;

const box = "w-full rounded-pill border-2 border-soil-200 bg-white px-4 text-body text-soil-900 outline-none focus:border-green-500";
const input = `${box} h-11`;
const area = "w-full rounded-card border-2 border-soil-200 bg-white px-4 py-2 text-body text-soil-900 outline-none focus:border-green-500";

type Props = {
  title: string;
  initial: OreumForm;
  busy: boolean;
  /** 실패하면 문구, 성공하면 null */
  onSave: (input: OreumInputBody) => Promise<string | null>;
  onCancel: () => void;
};

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-caption text-soil-800">
        {label}
      </label>
      {children}
    </div>
  );
}

export function AdminOreumForm({ title, initial, busy, onSave, onCancel }: Props) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof OreumForm>(key: K, value: OreumForm[K]) {
    setForm((old) => ({ ...old, [key]: value }));
    setError(null);
  }

  /** 글자 칸 하나: 입력 칸 id 는 "oreum-칸이름" */
  const textInput = (key: keyof OreumForm, label: string, mode?: "decimal") => (
    <Field id={`oreum-${key}`} label={label}>
      <input
        id={`oreum-${key}`}
        value={form[key] as string}
        onChange={(e) => set(key, e.target.value as never)}
        inputMode={mode}
        className={input}
      />
    </Field>
  );

  const yesNoSelect = (key: "parking" | "toilet", label: string) => (
    <Field id={`oreum-${key}`} label={label}>
      <select id={`oreum-${key}`} value={form[key]} onChange={(e) => set(key, e.target.value as YesNo)} className={input}>
        <option value="">{text.unknown}</option>
        <option value="yes">{text.yes}</option>
        <option value="no">{text.no}</option>
      </select>
    </Field>
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = formToInput(form);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setError(await onSave(result.input));
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h3 className="font-display text-body text-soil-900">{title}</h3>

      <div className="grid gap-3 sm:grid-cols-2">
        {textInput("name", f.name)}
        <Field id="oreum-city" label={f.city}>
          <select id="oreum-city" value={form.city} onChange={(e) => setForm((old) => changeCity(old, e.target.value))} className={input}>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        {textInput("region", f.region)}
        <Field id="oreum-area" label={f.area}>
          <select id="oreum-area" value={form.area} onChange={(e) => set("area", e.target.value as Area)} className={input}>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </Field>
      </div>
      {textInput("address", f.address)}

      <fieldset className="space-y-1">
        <legend className="text-caption text-soil-800">{f.location}</legend>
        <div className="grid grid-cols-2 gap-3">
          <input aria-label={f.lat} placeholder={f.lat} value={form.lat} onChange={(e) => set("lat", e.target.value)} inputMode="decimal" className={input} />
          <input aria-label={f.lng} placeholder={f.lng} value={form.lng} onChange={(e) => set("lng", e.target.value)} inputMode="decimal" className={input} />
        </div>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-3">
        {textInput("elevation", f.elevation, "decimal")}
        {textInput("relativeHeight", f.relativeHeight, "decimal")}
        {textInput("areaM2", f.areaM2, "decimal")}
      </div>
      <p className="text-caption text-soil-600">{text.gradeNote}</p>

      <div className="grid gap-3 sm:grid-cols-3">
        {textInput("shape", f.shape)}
        {yesNoSelect("parking", f.parking)}
        {yesNoSelect("toilet", f.toilet)}
      </div>
      <label className="flex items-center gap-2 text-body text-soil-800">
        <input type="checkbox" checked={form.restricted} onChange={(e) => set("restricted", e.target.checked)} className="size-5 accent-green-700" />
        {f.restricted}
      </label>

      {textInput("summary", f.summary)}
      <Field id="oreum-description" label={f.description}>
        <textarea id="oreum-description" rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} className={area} />
      </Field>

      {textInput("imageUrl", f.imageUrl)}
      <div className="grid gap-3 sm:grid-cols-2">
        {textInput("imageCredit", f.imageCredit)}
        {textInput("imageSourceUrl", f.imageSourceUrl)}
      </div>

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
