"use client";

// 이 파일이 하는 일: 마이페이지의 "프로필 바꾸기". 처음 고르기 창과 같은 아이콘 칸(ProfileIconGrid)을 쓰고, 바꿨을 때만 저장할 수 있습니다.
import { useState } from "react";
import { BRAND } from "@/lib/brand";
import type { ProfileIconId } from "@/lib/profile";
import { ProfileIconGrid } from "./ProfileIconGrid";
import { primaryButton } from "./ui";

type Props = {
  current: ProfileIconId;
  onSave: (icon: ProfileIconId) => Promise<boolean>;
};

const text = BRAND.myPage;

export function MyProfileIconForm({ current, onSave }: Props) {
  const [selected, setSelected] = useState<ProfileIconId>(current);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  // 저장한 아이콘(또는 다른 곳에서 바꾼 값)이 들어오면 고른 칸을 맞춥니다. key 로 새로 만들면 "저장했어요"까지 사라져서
  const [shown, setShown] = useState(current);
  if (current !== shown) {
    setShown(current);
    setSelected(current);
  }

  async function save() {
    setStatus("saving");
    setStatus((await onSave(selected)) ? "saved" : "failed");
  }

  return (
    <div className="space-y-4">
      <h2 className="font-display text-card-title text-soil-900">{text.profileTitle}</h2>
      <ProfileIconGrid
        selected={selected}
        onSelect={(icon) => {
          setSelected(icon);
          setStatus("idle");
        }}
      />
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={save}
          disabled={status === "saving" || selected === current}
          className={`${primaryButton} h-11 px-8 text-body disabled:opacity-50`}
        >
          {status === "saving" ? text.saving : text.save}
        </button>
        {status === "saved" && <p className="text-caption text-green-700">{text.saved}</p>}
        {status === "failed" && (
          <p role="alert" className="text-caption text-error">
            {text.saveError}
          </p>
        )}
      </div>
    </div>
  );
}
