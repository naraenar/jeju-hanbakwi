"use client";

// 이 파일이 하는 일: 처음 로그인했을 때 뜨는 프로필 고르기 창.
// 우리가 준비한 펠트 아이콘 일곱 가지 중에서만 고릅니다. 돌하르방을 미리 골라 둡니다.
// 닫기 버튼이 없습니다: 하나를 골라야 끝나며, 그냥 "이 친구로 할게요"를 누르면 돌하르방으로 정해집니다.
import { useState } from "react";
import { Check } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { DEFAULT_PROFILE_ICON, PROFILE_ICONS, type ProfileIconId } from "@/lib/profile";
import { ProfileIcon } from "./ProfileIcon";
import { primaryButton } from "./ui";

type Props = {
  /** 저장. 성공하면 true (그러면 부모가 창을 닫습니다) */
  onSave: (icon: ProfileIconId) => Promise<boolean>;
};

export function ProfilePicker({ onSave }: Props) {
  const [selected, setSelected] = useState<ProfileIconId>(DEFAULT_PROFILE_ICON);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const text = BRAND.profilePicker;

  async function save() {
    setSaving(true);
    setFailed(false);
    const ok = await onSave(selected);
    // 성공하면 로그인 상태가 바뀌며 이 창이 사라지므로, 실패했을 때만 되돌립니다.
    if (!ok) {
      setSaving(false);
      setFailed(true);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-soil-900/40 p-3 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-picker-title"
        className="felt-pop stitch-soil animate-slide-up relative max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-card bg-cream p-6 text-center sm:p-8"
      >
        <div className="flex justify-center">
          <ProfileIcon icon={selected} size={88} />
        </div>
        <h2 id="profile-picker-title" className="mt-4 font-display text-title text-soil-900">
          {text.title}
        </h2>
        <p className="mt-1 text-body text-soil-700">{text.body}</p>

        <div role="radiogroup" aria-label="프로필 아이콘" className="mt-6 flex flex-wrap justify-center gap-x-1 gap-y-4">
          {PROFILE_ICONS.map(({ id, label }) => {
            const on = id === selected;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setSelected(id)}
                className="group flex w-[4.75rem] flex-col items-center gap-1.5 rounded-card p-1 transition-transform active:scale-95"
              >
                <span
                  className={`relative rounded-full p-1 transition-colors ${on ? "bg-green-500" : "bg-transparent group-hover:bg-soil-200"}`}
                >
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

        {failed && (
          <p role="alert" className="mt-4 text-caption text-error">
            {text.error}
          </p>
        )}
        <button type="button" onClick={save} disabled={saving} className={`${primaryButton} mt-6 w-full disabled:opacity-60`}>
          {saving ? text.saving : text.confirm}
        </button>
      </div>
    </div>
  );
}
