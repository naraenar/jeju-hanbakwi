// 지도 추천 그림 여섯 가지를 한곳에서: 추천 카드의 동그란 창 · 관리자 그림 고르기가 함께 씁니다.
// 그림은 viewBox -30 -30 60 60 기준. 비행기 그림만 크기(88단위)가 달라 줄이고 살짝 기울여 맞춥니다.
import type { MapSpotArt as Art } from "@/lib/map-spots";
import { CamelliaArt } from "./CamelliaFlower";
import { CanolaArt } from "./CanolaFlower";
import { CraterArt } from "./FeltCrater";
import { HorseArt } from "./FeltHorse";
import { PlaneArt } from "./FeltPlane";
import { SilverGrassArt } from "./SilverGrass";

/** 동그란 창 · 이름표 바탕색 */
export const SPOT_SKY: Record<Art, string> = {
  grass: "bg-autumn-sky",
  horse: "bg-meadow",
  camellia: "bg-sunset-sky",
  canola: "bg-sunrise-sky",
  crater: "bg-map-sea",
  plane: "bg-map-sea",
};

export function MapSpotArt({ art }: { art: Art }) {
  if (art === "grass") return <SilverGrassArt />;
  if (art === "horse") return <HorseArt />;
  if (art === "camellia") return <CamelliaArt />;
  if (art === "canola") return <CanolaArt />;
  if (art === "crater") return <CraterArt />;
  return (
    <g transform="rotate(-24) scale(0.66)">
      <PlaneArt />
    </g>
  );
}
