// 메인(첫 페이지): 지금 위치 → 일출·일몰 카드(해 시간대에만) → 차로 N분 안의 바다
// 배경은 접속한 시각에 따라 바뀝니다: 새벽(일출 시간대) · 낮(바다) · 노을(일몰 시간대) · 밤하늘. PageBackdrop
// 장소 목록은 아직 테스트 데이터(lib/sample-data.ts)입니다.
//
// 화면 확인용 주소 (시각과 상관없이 보기)
//   /?preview=day        낮 (바다 배경, 해 카드 없음)
//   /?preview=sunrise    일출 시간대 (새벽 하늘 + 일출 카드)
//   /?preview=sunset     일몰 시간대 (노을 + 일몰 카드)
//   /?preview=night      밤 (밤하늘 배경, 해 카드 없음)
//   &weather=clear|cloudy|overcast|rain   날씨 (맑음 · 구름 많음 · 흐림 · 비). 예) /?preview=sunset&weather=rain
//   날씨는 아직 날씨 API 를 붙이지 않아 주소로 고르지 않으면 "맑음" 입니다.
//   /?preview=locating   위치 찾는 중
//   /?preview=loading    목록 불러오는 중
//   /?preview=error      목록 오류
import { CoastSection } from "@/components/CoastSection";
import { HomeHero } from "@/components/HomeHero";
import { PageBackdrop } from "@/components/PageBackdrop";
import { SunCard } from "@/components/SunCard";
import { moodOf, reachableBefore, type SunInfo } from "@/lib/coast";
import { SAMPLE_LOCATION, SAMPLE_SPOTS, SAMPLE_SUNRISE, SAMPLE_SUNSET } from "@/lib/sample-data";
import { currentSun, isNight } from "@/lib/sun";
import { parseWeather } from "@/lib/weather";

type Props = { searchParams: Promise<{ preview?: string | string[]; weather?: string | string[] }> };

/** 주소로 고른 미리 보기가 있으면 그것을, 없으면 지금 시각으로 해 시간대를 정합니다. */
function pickSun(preview: string | string[] | undefined): SunInfo | null {
  if (preview === "sunrise") return SAMPLE_SUNRISE;
  if (preview === "sunset") return SAMPLE_SUNSET;
  if (preview === "day" || preview === "night") return null;
  return currentSun(new Date(), SAMPLE_LOCATION.lat, SAMPLE_LOCATION.lng);
}

/** 밤인지: 미리 보기로 골랐으면 그대로, 아니면 지금 시각으로 */
function pickNight(preview: string | string[] | undefined): boolean {
  if (preview === "night") return true;
  if (preview === "day" || preview === "sunrise" || preview === "sunset") return false;
  return isNight(new Date(), SAMPLE_LOCATION.lat, SAMPLE_LOCATION.lng);
}

export default async function HomePage({ searchParams }: Props) {
  const { preview, weather: weatherParam } = await searchParams;
  const sun = pickSun(preview);
  const night = pickNight(preview);
  // 3단계에서 서버(/weather)의 응답으로 바꿉니다
  const weather = parseWeather(weatherParam);

  const sunSpots = sun
    ? reachableBefore(
        SAMPLE_SPOTS.filter((spot) => (sun.type === "sunset" ? spot.sunsetSpot : spot.sunriseSpot)),
        sun.remainingMinutes,
      )
    : [];

  return (
    <>
      <PageBackdrop mood={moodOf(sun, night)} weather={weather} />

      <HomeHero locationLabel={preview === "locating" ? null : SAMPLE_LOCATION.label} />

      <div className="mx-auto max-w-[1120px] space-y-6 px-4 pb-12 md:px-6">
        {sun && <SunCard {...sun} spots={sunSpots} />}

        <CoastSection
          allSpots={SAMPLE_SPOTS}
          forceStatus={preview === "loading" || preview === "error" ? preview : undefined}
        />
      </div>
    </>
  );
}
