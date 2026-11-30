// 일출·일몰 카드. 해 시간대(일출·일몰 2시간 전 ~ 30분 후)에만 메인 맨 위에 나옵니다.
// 해 색(sunrise / sunset / sun-bg)이 도는 유리판이라 나타나면 바로 눈에 띕니다.
import { Sunrise, Sunset } from "lucide-react";
import { formatRemaining, formatTrip, sunLabel, type CoastSpot, type SunInfo } from "@/lib/coast";
import { SpotPhoto } from "./SpotPhoto";

type Props = SunInfo & {
  /** 해가 뜨거나 지기 전에 닿을 수 있는 명소 (최대 3곳) */
  spots: CoastSpot[];
};

export function SunCard({ type, time, remainingMinutes, next, spots }: Props) {
  const isSunset = type === "sunset";
  const Icon = isSunset ? Sunset : Sunrise;
  const label = sunLabel(type);

  return (
    <section aria-label={`오늘 ${label}`} className="glass-warm rounded-card p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <span
          className={`flex size-14 shrink-0 items-center justify-center rounded-pill ${isSunset ? "bg-sunset" : "bg-sunrise"} text-stone-900 shadow-card`}
        >
          <Icon size={28} aria-hidden="true" />
        </span>
        <div>
          <p className="text-caption font-semibold text-stone-700">오늘 {label}</p>
          <p className="flex items-baseline gap-2">
            <span className="text-number font-extrabold tabular-nums text-stone-900">{time}</span>
            <span className="text-body font-semibold text-stone-700">
              · {remainingMinutes > 0 ? formatRemaining(remainingMinutes) : `지금 해가 ${isSunset ? "지고" : "뜨고"} 있어요`}
            </span>
          </p>
        </div>
      </div>

      {spots.length > 0 ? (
        <>
          <h2 className="mb-3 mt-5 text-body font-bold text-stone-900">
            지금 출발하면 {label} 전에 닿는 {isSunset ? "노을" : "해돋이"} 명소
          </h2>
          <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:grid md:grid-cols-3 md:px-0">
            {spots.map((spot) => (
              <li
                key={spot.id}
                className="flex w-60 shrink-0 items-center gap-3 rounded-button border border-white/70 bg-white/70 p-2.5 md:w-auto"
              >
                <SpotPhoto src={spot.imageUrl} alt={spot.name} className="size-16 shrink-0 rounded-[10px]" />
                <div className="min-w-0">
                  <p className="truncate text-body font-bold text-stone-900">{spot.name}</p>
                  <p className="text-caption text-stone-700">{formatTrip(spot.minutes, spot.km)}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-4 text-body text-stone-700">
          지금 출발하면 {label} 전에 닿기 어려워요. 다음 {sunLabel(next.type)}은{" "}
          <strong className="tabular-nums">{next.time}</strong>
        </p>
      )}
    </section>
  );
}
