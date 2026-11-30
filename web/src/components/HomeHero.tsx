// 메인 맨 위: 지금 위치 + 큰 인사말
// 이 자리의 배경은 늘 어두워서(globals.css 의 .backdrop-* 위쪽 340px) 흰 글자를 씁니다.
// "다시 찾기" 는 아직 모양만 있습니다. (위치 찾기는 다음 단계)
import { LoaderCircle, MapPin, RefreshCw } from "lucide-react";
import { BRAND } from "@/lib/brand";

type Props = {
  /** 동네 이름. null 이면 위치를 찾는 중 */
  locationLabel: string | null;
};

const pill = "glass-dark inline-flex items-center gap-2 rounded-pill px-4 py-2 text-caption font-medium";

export function HomeHero({ locationLabel }: Props) {
  return (
    <section className="mx-auto max-w-[1120px] space-y-4 px-4 pb-6 pt-8 md:px-6 md:pt-12">
      <div className="flex flex-wrap items-center gap-2">
        <p className={pill}>
          {locationLabel ? (
            <>
              <MapPin size={16} className="text-blue-200" aria-hidden="true" />
              지금 위치: <strong className="font-bold">{locationLabel}</strong>
            </>
          ) : (
            <>
              <LoaderCircle size={16} className="animate-spin text-blue-200" aria-hidden="true" />
              지금 계신 곳을 찾고 있어요
            </>
          )}
        </p>
        {locationLabel && (
          <button type="button" className={`${pill} transition-colors hover:bg-white/20`}>
            <RefreshCw size={14} aria-hidden="true" />
            다시 찾기
          </button>
        )}
      </div>

      <div className="space-y-2">
        <h1 className="sky-text text-display-sm font-extrabold text-white md:text-display">{BRAND.greeting}</h1>
        <p className="sky-text text-body text-blue-100">{BRAND.description}</p>
      </div>
    </section>
  );
}
