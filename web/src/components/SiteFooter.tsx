// 유리 바닥글
import { BRAND } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1120px] px-4 pb-8 md:px-6">
      <div className="glass space-y-1 rounded-card px-5 py-5">
        <p className="text-body font-bold text-stone-900">{BRAND.name}</p>
        <p className="text-caption text-stone-700">{BRAND.footerNote}</p>
      </div>
    </footer>
  );
}
