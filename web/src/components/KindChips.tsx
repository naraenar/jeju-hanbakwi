// 해안 명소 종류 칩 (전체 · 해변 · 포구 · 해안도로 · 등대 · 해안 절경)
import { KINDS, type KindFilter } from "@/lib/coast";
import { chip } from "./ui";

const OPTIONS: KindFilter[] = ["전체", ...KINDS];

export function KindChips({ value, onChange }: { value: KindFilter; onChange: (kind: KindFilter) => void }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-0" role="group" aria-label="종류">
      {OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={chip(option === value)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
