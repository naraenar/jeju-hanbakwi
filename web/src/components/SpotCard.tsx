// 명소 카드: 사진 → 종류 → 이름 → 이동 시간 → 한 줄 소개
// 유리판이라 뒤 배경이 흐리게 비칩니다. 누르면 상세로 가야 하지만 상세 화면은 다음 단계라 모양만 있습니다.
import { View } from "lucide-react";
import { formatTrip, type CoastSpot } from "@/lib/coast";
import { SpotPhoto } from "./SpotPhoto";

export function SpotCard({ spot }: { spot: CoastSpot }) {
  return (
    <article className="glass group overflow-hidden rounded-card transition-transform hover:-translate-y-0.5">
      <div className="relative p-2 pb-0">
        <SpotPhoto src={spot.imageUrl} alt={spot.name} className="aspect-[4/3] w-full rounded-[14px]" />
        {spot.hasStreetView && (
          <span className="glass-dark absolute right-4 top-4 inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-caption font-medium">
            <View size={14} aria-hidden="true" />
            거리뷰
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-4">
        <span className="inline-block rounded-pill bg-blue-100/90 px-2.5 py-0.5 text-caption font-semibold text-blue-800">
          {spot.kind}
        </span>
        <h3 className="text-card-title font-bold text-stone-900 group-hover:text-blue-700">{spot.name}</h3>
        <p className="text-caption font-semibold text-blue-700">{formatTrip(spot.minutes, spot.km)}</p>
        <p className="text-body text-stone-700">{spot.summary}</p>
      </div>
    </article>
  );
}
