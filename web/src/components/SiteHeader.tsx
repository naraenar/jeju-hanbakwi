// 맨 위 머리글: 로고 + 오른쪽 로그인 칸. 아래에 바느질 선을 둘러 펠트 띠처럼 보이게 합니다.
// (추천받기는 대표 메시지 아래 큰 버튼 하나만 둡니다)
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { LoginButton } from "./LoginButton";
import { OreumMark } from "./OreumLogo";

export function SiteHeader() {
  return (
    <header className="felt sticky top-0 z-30 bg-white">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-4 md:px-6">
        {/* 로고를 누르면 첫 화면으로 (마이페이지에서 돌아갈 길) */}
        <Link href="/" className="flex items-center gap-2" aria-label={`${BRAND.name} 첫 화면`}>
          <OreumMark size={40} />
          <span className="font-display text-title text-soil-900">{BRAND.name}</span>
        </Link>
        <div className="ml-auto">
          <LoginButton />
        </div>
      </div>
      {/* 아래쪽 바느질 선 */}
      <div aria-hidden="true" className="h-0 border-b-2 border-dashed border-soil-300" />
    </header>
  );
}
