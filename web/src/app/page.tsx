// 메인(첫 페이지): 헤더 → "오늘은 어느 오롬?" → 제주 지도(오름 아이콘·상세) → 난이도별 코스 → 검색 → 푸터
// 오름 자료는 화면이 열린 뒤 서버(api)에서 받습니다. (components/OreumHome → hooks/useOreums → lib/api.ts)
//
// 화면 확인용 주소 (불러오는 중 · 오류 모습 보기)
//   /?preview=loading   불러오는 중
//   /?preview=error     오류
import { OreumHome } from "@/components/OreumHome";

type Props = { searchParams: Promise<{ preview?: string | string[] }> };

export default async function HomePage({ searchParams }: Props) {
  const { preview } = await searchParams;
  return <OreumHome forceStatus={preview === "loading" || preview === "error" ? preview : undefined} />;
}
