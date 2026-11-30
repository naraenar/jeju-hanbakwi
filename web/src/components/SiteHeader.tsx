// 맨 위 머리글. 어두운 유리라서 아래 배경이 흐리게 비치고, 내려도 위에 붙어 있습니다.
import { BRAND } from "@/lib/brand";
import { WaveMark } from "./WaveMark";

export function SiteHeader() {
  return (
    <header className="glass-dark sticky top-0 z-20 border-x-0 border-t-0">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center gap-2.5 px-4 md:px-6">
        <WaveMark width={30} className="text-white" />
        <span className="text-card-title font-extrabold text-white">{BRAND.name}</span>
      </div>
    </header>
  );
}
