import type { Metadata, Viewport } from "next";
import { Gowun_Dodum, Jua } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { BRAND } from "@/lib/brand";

// 글꼴: 주아(제목, 동글동글) · 고운돋움(본문). next/font 가 빌드할 때 받아 사이트와 함께 내보냅니다.
// 한글 글자는 subsets 에 없어도 필요할 때 나눠 받아 옵니다. 이름은 globals.css 의 --font-* 가 씁니다.
const jua = Jua({ weight: "400", subsets: ["latin"], variable: "--font-jua", display: "swap" });
const gowun = Gowun_Dodum({ weight: "400", subsets: ["latin"], variable: "--font-gowun", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${BRAND.name} - ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
};

// 모바일 브라우저 주소창 색. CSS 변수를 쓸 수 없는 자리라 green-500 값을 그대로 적습니다.
export const viewport: Viewport = { themeColor: "#6CC13A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${jua.variable} ${gowun.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
