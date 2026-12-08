// 오름 상세 정보 (F2)
// PC(768px 이상): 지도 오른쪽 위에 겹쳐 뜨는 패널 / 휴대폰: 아래에서 올라오는 시트 + 뒤 어둡게
// 묶음 아이콘("+2")을 누르면 그 자리의 오름들이 차례로 함께 나옵니다.
// 길찾기: 위치 권한을 이미 허용한 사람은 지금 위치를 출발지로 카카오맵에 넘깁니다(권한 창은 띄우지 않음).
import { Car, Clock, Footprints, Lock, Mountain, Navigation, Sparkles, Toilet, X } from "lucide-react";
import { directionsUrl, type LatLng } from "@/lib/directions";
import { facilityText, type Oreum } from "@/lib/oreum";
import { confirmedSummit } from "@/lib/summits";
import { useGrantedLocation } from "@/hooks/useMyLocation";
import type { SummitControl } from "@/hooks/useSummits";
import { useAdmin } from "@/hooks/useAdmin";
import { useReviews } from "@/hooks/useReviews";
import { DifficultyBadge } from "./DifficultyBadge";
import { useAuth } from "./AuthProvider";
import { OreumArt } from "./OreumArt";
import { ReviewSection } from "./ReviewSection";
import { SummitButton } from "./SummitButton";
import { primaryButton } from "./ui";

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
        // 스크롤은 안쪽 칸이 맡고, 카드는 오른쪽에 여백(pr-2)을 둬서 스크롤바가 카드 가장자리 · 지도 테두리 점선에서 떨어져 보이게
        className="felt-pop animate-slide-up fixed inset-x-0 bottom-0 z-50 flex max-h-[78vh] flex-col overflow-hidden rounded-t-sheet bg-white py-2 pr-2 md:absolute md:inset-auto md:right-4 md:top-4 md:bottom-4 md:w-[360px] md:rounded-card"
      >
        <div className="felt-scrollbar relative min-h-0 flex-1 overflow-y-auto pb-3 pl-5 pr-3 pt-1 md:pt-3">
          {/* 휴대폰 시트 손잡이 */}
          <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-pill bg-soil-200 md:hidden" />

          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="absolute right-3 top-3 z-10 flex size-7 items-center justify-center rounded-full bg-white/90 text-soil-800 shadow-soft hover:bg-soil-100"
          >
            <X size={15} strokeWidth={2.5} />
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
        </div>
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
  const summits = props.summit?.summits;
  const summited = Boolean(summits?.byId.has(props.oreum.id));
  // 리뷰는 서버가 완등 · 취소를 마친 뒤에 다시 불러옵니다(취소하면 서버가 내 리뷰를 지우므로, 그 전에 부르면 옛 리뷰가 남음)
  const confirmed = summits ? confirmedSummit(summits.byId, summits.pending, props.oreum.id) : false;
  const reviews = useReviews(props.oreum.id, auth.token, auth.email, confirmed);
  const admin = useAdmin(auth.token, auth.email);
  // 리뷰를 다 불러오기 전에는 "모름"(undefined) — 있는 리뷰를 확인 없이 지우지 않게
  const hasReview = reviews.status === "ready" ? reviews.mine !== null : undefined;
  const summit = props.summit && { ...props.summit, hasReview };
  return (
    <>
      <OreumInfo {...props} summit={summit} />
      <ReviewSection reviews={reviews} loggedIn={Boolean(props.summit?.summits.loggedIn)} summited={summited} isAdmin={admin.isAdmin} />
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
          {/* 오름 사진은 저작권 때문에 싣지 않습니다. 이름이 맨 위 (오른쪽 닫기 버튼 자리는 비움) */}
          <div className="flex items-center gap-2 pr-10">
            <Heading id={titleId} className="optical-center min-w-0 font-display text-display-sm text-soil-900">
              {oreum.name}
            </Heading>
            <DifficultyBadge oreum={oreum} />
          </div>
          <p className="mt-1 text-caption text-soil-600">{oreum.address || oreum.region}</p>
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
      {/* 소개는 긴 소개(description) 하나만. 한 줄 소개 · 어림값 · 대략 위치 안내는 카드에서 뺐습니다(다른 곳에 따로 둘 예정) */}
      {!compact && oreum.description && <p className="mt-4 text-body text-soil-700">{oreum.description}</p>}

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

      {/* 길찾기 → 완등 순서: 소개 · 주차장 · 화장실을 본 다음 길을 찾고, 다녀와서 완등을 누르게 */}
      <a href={directionsUrl(oreum, from)} target="_blank" rel="noreferrer" className={`${primaryButton} mt-4 w-full !bg-green-600 !text-white hover:!bg-green-500`}>
        <Navigation size={16} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
        <span className="optical-center truncate">{compact ? `${oreum.name} 길찾기` : "길찾기"}</span>
      </a>

      {summit && (
        <div className={compact ? "mt-3" : "mt-4"}>
          <SummitButton
            oreumId={oreum.id}
            summits={summit.summits}
            onLogin={summit.onLogin}
            compact={compact}
            hasReview={compact ? undefined : summit.hasReview}
          />
        </div>
      )}
    </>
  );
}
