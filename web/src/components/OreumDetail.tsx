// 오름 상세 정보 (F2)
// PC(768px 이상): 지도 오른쪽 위에 겹쳐 뜨는 패널 / 휴대폰: 아래에서 올라오는 시트 + 뒤 어둡게
// 묶음 아이콘("+2")을 누르면 그 자리의 오름들이 차례로 함께 나옵니다.
// 길찾기: 위치 권한을 이미 허용한 사람은 지금 위치를 출발지로 카카오맵에 넘깁니다(권한 창은 띄우지 않음).
import { Car, Clock, Footprints, Lock, Mountain, Navigation, Sparkles, Toilet, X } from "lucide-react";
import { directionsUrl, usesStart, type LatLng } from "@/lib/directions";
import { facilityText, locationNote, type Oreum } from "@/lib/oreum";
import { useGrantedLocation } from "@/hooks/useMyLocation";
import type { SummitControl } from "@/hooks/useSummits";
import { useReviews } from "@/hooks/useReviews";
import { DifficultyBadge } from "./DifficultyBadge";
import { useAuth } from "./AuthProvider";
import { OreumArt } from "./OreumArt";
import { ReviewSection } from "./ReviewSection";
import { SummitButton } from "./SummitButton";
import { primaryButton, secondaryButton } from "./ui";

type Props = {
  /** 보여 줄 오름 (하나 또는 묶음 아이콘의 여럿) */
  oreums: Oreum[];
  /** 추천에서 열었을 때 보여 줄 추천 이유 */
  reason?: string;
  onClose: () => void;
  /** 완등 스탬프 상태(hooks/useSummits). 로그인 설정이 없으면 넘기지 않아 버튼을 감춥니다 */
  summits?: SummitControl;
  onLogin?: () => void;
};

export function OreumDetail({ oreums, reason, onClose, summits, onLogin }: Props) {
  const summit = summits && onLogin ? { summits, onLogin } : undefined;
  const many = oreums.length > 1;
  const titleId = "oreum-detail-title";
  // 길찾기 출발지: 위치 권한을 이미 허용했을 때만 지금 위치 (lib/directions.ts)
  const from = useGrantedLocation();

  return (
    <>
      {/* 휴대폰: 뒤를 어둡게, 누르면 닫힘 */}
      <button type="button" aria-label="상세 닫기" onClick={onClose} className="fixed inset-0 z-40 bg-soil-900/30 md:hidden" />

      <aside
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        className="felt-pop animate-slide-up fixed inset-x-0 bottom-0 z-50 max-h-[78vh] overflow-y-auto rounded-t-sheet bg-white p-5 pt-3 md:absolute md:inset-auto md:right-4 md:top-4 md:bottom-4 md:w-[360px] md:rounded-card md:p-5"
      >
        {/* 휴대폰 시트 손잡이 */}
        <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-pill bg-soil-200 md:hidden" />

        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-full bg-white/90 text-soil-800 shadow-soft hover:bg-soil-100"
        >
          <X size={18} strokeWidth={2.5} />
        </button>

        {many ? (
          <>
            <h2 id={titleId} className="pr-10 font-display text-title text-soil-900">
              이 근처 오름 {oreums.length}곳
            </h2>
            <p className="text-caption text-soil-600">가까이 모여 있어 한 아이콘으로 묶었어요.</p>
            <ol className="mt-4 space-y-4">
              {oreums.map((oreum, i) => (
                <li key={oreum.id} className="felt stitch-soil rounded-card bg-cream p-4">
                  <OreumInfo oreum={oreum} compact index={i + 1} from={from} summit={summit} />
                </li>
              ))}
            </ol>
          </>
        ) : (
          oreums[0] && <SingleOreum oreum={oreums[0]} reason={reason} titleId={titleId} from={from} summit={summit} />
        )}
      </aside>
    </>
  );
}

/**
 * 오름 하나만 열렸을 때: 정보 + 리뷰. 리뷰 상태는 여기서 불러와,
 * 완등 버튼(리뷰가 있으면 취소 전에 "리뷰도 지워져요" 확인)과 리뷰 칸이 함께 씁니다.
 */
function SingleOreum(props: Omit<InfoProps, "compact" | "index">) {
  const auth = useAuth();
  const summited = Boolean(props.summit?.summits.byId.has(props.oreum.id));
  const reviews = useReviews(props.oreum.id, auth.token, auth.email, summited);
  // 리뷰를 다 불러오기 전에는 "모름"(undefined) — 있는 리뷰를 확인 없이 지우지 않게
  const hasReview = reviews.status === "ready" ? reviews.mine !== null : undefined;
  const summit = props.summit && { ...props.summit, hasReview };
  return (
    <>
      <OreumInfo {...props} summit={summit} />
      <ReviewSection reviews={reviews} loggedIn={Boolean(props.summit?.summits.loggedIn)} summited={summited} />
    </>
  );
}

type InfoProps = {
  /** 길찾기 출발지 (위치 권한을 허용했을 때의 지금 위치). 없으면 도착지만 */
  from?: LatLng | null;
  oreum: Oreum;
  reason?: string;
  /** 묶음에서 여러 개를 나란히 보여 줄 때: 사진을 작게, 버튼을 작게 */
  compact?: boolean;
  index?: number;
  titleId?: string;
  /** hasReview: 이 오름에 내 리뷰가 있는지 (모르면 없음 — 묶음 카드) */
  summit?: { summits: SummitControl; onLogin: () => void; hasReview?: boolean };
};

/** 오름 하나의 정보. 상세 하나일 때는 크게, 묶음일 때는 작게 씁니다. */
function OreumInfo({ oreum, reason, compact = false, index, titleId, from, summit }: InfoProps) {
  const Heading = compact ? "h3" : "h2";
  return (
    <>
      {oreum.restricted && (
        <p className="mb-3 flex items-center gap-2 rounded-pill bg-restricted px-4 py-2 font-display text-caption text-soil-900">
          <Lock size={14} strokeWidth={2.5} aria-hidden="true" />
          <span className="optical-center">지금은 휴식년이라 들어갈 수 없어요</span>
        </p>
      )}

      {compact ? (
        <div className="flex items-center gap-3">
          <span className="relative shrink-0">
            <OreumArt oreum={oreum} className="size-16 rounded-photo" />
            {index && (
              <span className="felt stitch stitch-sm absolute -left-2 -top-2 flex size-7 items-center justify-center rounded-full bg-green-500 font-display text-caption text-soil-900">
                <span className="optical-center">{index}</span>
              </span>
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Heading className="optical-center font-display text-card-title text-soil-900">{oreum.name}</Heading>
              <DifficultyBadge oreum={oreum} />
            </div>
            <p className="text-caption text-soil-600">{oreum.region}</p>
          </div>
        </div>
      ) : (
        <>
          <OreumArt oreum={oreum} className="stitch-soil aspect-[16/10] w-full rounded-photo" />
          {/* 공개 라이선스 사진은 출처를 꼭 보여 줍니다 (docs/api.md) */}
          {oreum.imageCredit && (
            <p className="mt-1 text-right text-caption text-soil-500">
              사진:{" "}
              {oreum.imageSourceUrl ? (
                <a href={oreum.imageSourceUrl} target="_blank" rel="noreferrer" className="underline">
                  {oreum.imageCredit}
                </a>
              ) : (
                oreum.imageCredit
              )}
            </p>
          )}
          <div className="mt-4 flex items-center gap-2">
            <Heading id={titleId} className="optical-center min-w-0 font-display text-title text-soil-900">
              {oreum.name}
            </Heading>
            <DifficultyBadge oreum={oreum} />
          </div>
          {/* 소재지(지번 주소)는 이름 바로 아래에 */}
          <p className="mt-0.5 text-caption text-soil-600">{oreum.address || oreum.region}</p>
          {/* 완등 스탬프는 이름 바로 아래: 올랐는지가 이 오름에 대한 "나의" 첫 정보라서 */}
          {summit && (
            <div className="mt-3">
              <SummitButton oreumId={oreum.id} summits={summit.summits} onLogin={summit.onLogin} hasReview={summit.hasReview} />
            </div>
          )}
        </>
      )}

      {reason && (
        <p className="mt-3 flex gap-2 rounded-[18px] bg-green-100 p-3 text-body text-soil-800">
          <Sparkles size={18} strokeWidth={2.25} className="mt-0.5 shrink-0 text-green-700" aria-hidden="true" />
          {reason}
        </p>
      )}

      {/* 숫자 세 칸: 비고(기슭에서 정상까지 = 실제로 오르는 높이) · 왕복 거리 · 왕복 시간 */}
      <dl className={`grid grid-cols-3 gap-2 text-center ${compact ? "mt-3" : "mt-4"}`}>
        {[
          { label: "오르는 높이", value: `${oreum.relativeHeight}m`, icon: Mountain },
          { label: "왕복 거리", value: `${oreum.trailKm}km`, icon: Footprints },
          { label: "왕복 시간", value: `${oreum.minutes}분`, icon: Clock },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className={`felt rounded-[18px] px-1 ${compact ? "bg-white py-2" : "bg-soil-100 py-3"}`}>
            {/* 좁은 칸이라 이름표가 두 줄로 넘어가지 않게 한 줄로 (아이콘·간격을 조금 줄임) */}
            <dt className={`flex items-center justify-center gap-0.5 whitespace-nowrap text-soil-600 ${compact ? "text-[12px] leading-4" : "text-caption"}`}>
              <Icon size={12} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
              {label}
            </dt>
            <dd className={`optical-center mt-1 font-display tabular-nums text-soil-900 ${compact ? "text-card-title" : "text-number"}`}>{value}</dd>
          </div>
        ))}
      </dl>
      {/* 어림값 안내는 한 줄로 (좁으면 끝을 … 으로) */}
      {!compact && <p className="mt-2 truncate text-caption text-soil-600">거리·시간은 높이와 넓이로 어림한 값이에요.</p>}

      {oreum.summary && <p className={`font-display text-card-title text-soil-900 ${compact ? "mt-3" : "mt-4"}`}>{oreum.summary}</p>}
      {/* 한 줄 소개가 없으면 안내 문구와 붙지 않게 소개 글 위를 띄웁니다 */}
      {!compact && <p className={`text-body text-soil-700 ${oreum.summary ? "mt-1" : "mt-3"}`}>{oreum.description}</p>}
      {/* 직접 넣은 대략의 위치일 때만 안내 (OpenStreetMap 출처는 지도 상자 아래 오른쪽에 한 번) */}
      {!compact && locationNote(oreum.locationSource) && (
        <p className="mt-1 text-caption text-soil-500">{locationNote(oreum.locationSource)}</p>
      )}

      {/* 묶음의 작은 카드에서는 두 칩이 한 줄에 들어가게 여백·글자를 줄입니다 */}
      <ul className={`mt-3 flex flex-wrap text-soil-700 ${compact ? "gap-1.5 text-[12px] leading-4" : "gap-2 text-caption"}`}>
        {[
          { label: "주차장", value: oreum.parking, icon: Car },
          { label: "화장실", value: oreum.toilet, icon: Toilet },
        ].map(({ label, value, icon: Icon }) => (
          <li
            key={label}
            className={`flex items-center gap-1 whitespace-nowrap rounded-pill py-1 ${compact ? "px-2" : "px-3"} ${
              value === null ? "bg-soil-100 text-soil-600" : value ? "bg-green-100" : "bg-soil-100 line-through"
            }`}
          >
            <Icon size={compact ? 13 : 14} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
            {label} {facilityText(value)}
          </li>
        ))}
      </ul>

      {compact && summit && (
        <div className="mt-3">
          <SummitButton oreumId={oreum.id} summits={summit.summits} onLogin={summit.onLogin} compact />
        </div>
      )}

      <a
        href={directionsUrl(oreum, from)}
        target="_blank"
        rel="noreferrer"
        className={compact ? `${secondaryButton} mt-3 w-full` : `${primaryButton} mt-5 w-full`}
      >
        <Navigation size={compact ? 16 : 18} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
        <span className="optical-center truncate">{compact ? `${oreum.name} 길찾기` : "길찾기"}</span>
      </a>
      {/* 출발지를 내 위치로 넣었을 때만 알려 줍니다 (위치는 우리 서버가 아니라 카카오맵으로만 넘어감) */}
      {usesStart(oreum, from) && (
        <p className={`text-center text-caption text-soil-600 ${compact ? "mt-1" : "mt-1.5"}`}>출발지: 내 위치 · 위치는 카카오맵으로만 넘어가요</p>
      )}
    </>
  );
}
