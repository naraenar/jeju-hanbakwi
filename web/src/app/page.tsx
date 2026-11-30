// 메인(첫 페이지): 헤더 → "오늘은 어느 오롬?" → 제주 지도(오름 아이콘·상세) → 검색 → 푸터
// 지금은 화면 디자인 단계라 테스트 데이터(lib/sample-oreums.ts)로 채웁니다.
//
// 화면 확인용 주소 (검색 목록의 상태 모습 보기)
//   /?preview=loading   검색 결과 불러오는 중
//   /?preview=error     검색 오류
import { OreumHome } from "@/components/OreumHome";
import { SAMPLE_OREUMS } from "@/lib/sample-oreums";

type Props = { searchParams: Promise<{ preview?: string | string[] }> };

export default async function HomePage({ searchParams }: Props) {
  const { preview } = await searchParams;
  return (
    <OreumHome
      oreums={SAMPLE_OREUMS}
      forceStatus={preview === "loading" || preview === "error" ? preview : undefined}
    />
  );
}
