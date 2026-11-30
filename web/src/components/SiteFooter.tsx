// 흙빛 펠트 바닥글 — 위쪽에 바느질 선
import { BRAND } from "@/lib/brand";
import { OreumMark } from "./OreumLogo";

export function SiteFooter() {
  return (
    <footer className="felt bg-soil-200">
      <div aria-hidden="true" className="h-0 border-t-2 border-dashed border-soil-400" />
      <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-8 md:flex-row md:items-center md:gap-4 md:px-6">
        <span className="flex items-center gap-2">
          <OreumMark size={32} />
          <span className="font-display text-card-title text-soil-900">{BRAND.name}</span>
        </span>
        <p className="text-caption text-soil-700">{BRAND.footerNote}</p>
      </div>
    </footer>
  );
}
