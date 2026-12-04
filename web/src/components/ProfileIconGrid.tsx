// 이 파일이 하는 일: 펠트 프로필 아이콘 여덟 가지를 늘어놓고 하나를 고르는 칸.
// 처음 로그인할 때의 고르기 창(ProfilePicker)과 마이페이지의 "프로필 바꾸기"가 같은 칸을 씁니다.
// 여덟 가지를 4개씩 두 줄로 늘어놓습니다(좁은 휴대폰에서도 4칸이 들어가게 칸 너비는 나눠 씀).
import { Check } from "lucide-react";
import { PROFILE_ICONS, type ProfileIconId } from "@/lib/profile";
import { ProfileIcon } from "./ProfileIcon";

type Props = {
  selected: ProfileIconId;
  onSelect: (icon: ProfileIconId) => void;
  className?: string;
};

export function ProfileIconGrid({ selected, onSelect, className = "" }: Props) {
  return (
    <div role="radiogroup" aria-label="프로필 아이콘" className={`mx-auto grid max-w-[22rem] grid-cols-4 gap-y-4 ${className}`}>
      {PROFILE_ICONS.map(({ id, label }) => {
        const on = id === selected;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onSelect(id)}
            className="group flex min-w-0 flex-col items-center gap-1.5 rounded-card p-1 transition-transform active:scale-95"
          >
            <span className={`relative rounded-full p-1 transition-colors ${on ? "bg-green-500" : "bg-transparent group-hover:bg-soil-200"}`}>
              <ProfileIcon icon={id} size={56} />
              {on && (
                <span className="felt absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-green-500 text-soil-900">
                  <Check size={14} strokeWidth={3} aria-hidden="true" />
                </span>
              )}
            </span>
            <span className={`font-display text-caption ${on ? "text-green-800" : "text-soil-700"}`}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
