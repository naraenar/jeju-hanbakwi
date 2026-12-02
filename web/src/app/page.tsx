// 메인(첫 페이지): 헤더 → "오늘은 어느 오롬?" → 제주 지도(오름 아이콘·상세) → 일출 · 일몰 명소 추천 → 검색 → 푸터
// 오름 자료는 화면이 열린 뒤 서버(api)에서 받습니다. (components/OreumHome → hooks/useOreums → lib/api.ts)
//
// 화면 확인용 주소
//   /?preview=loading   불러오는 중
//   /?preview=error     오류
//   /?preview=sunrise   해돋이 안내 말풍선 (디자인 확인용 예시 값)
//   /?preview=sunset    해넘이 안내 말풍선 (디자인 확인용 예시 값)
//   /?preview=spots-night-rain 처럼 일출 · 일몰 명소 추천을 경우 이름으로 하나 보기 (lib/sun-preview.ts 의 SUN_CASES)
//                       (주소에 없으면 지금 한국 시각으로 고름 — 해돋이 · 해넘이 시각 · 날씨는 아직 예시 값)
//   /preview/sun-spots  일출 · 일몰 명소 추천의 모든 경우를 한 화면에
import { OreumHome } from "@/components/OreumHome";
import { seoulClock } from "@/lib/sun";

type Props = { searchParams: Promise<{ preview?: string | string[] }> };

export default async function HomePage({ searchParams }: Props) {
  const { preview } = await searchParams;
  return (
    <OreumHome
      forceStatus={preview === "loading" || preview === "error" ? preview : undefined}
      sunPreview={preview === "sunrise" || preview === "sunset" ? preview : undefined}
      spotsPreview={typeof preview === "string" && preview.startsWith("spots-") ? preview.slice(6) : undefined}
      // 지금 한국 시각 (서버에서 한 번 정해 넘겨, 화면이 열릴 때 서버와 브라우저 결과가 같게)
      nowClock={seoulClock(new Date())}
    />
  );
}
