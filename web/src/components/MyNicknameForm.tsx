"use client";

// 이 파일이 하는 일: 마이페이지의 닉네임 칸. 규칙(lib/nickname.ts)은 처음부터 적어 두지 않고,
// "저장"을 눌렀는데 맞지 않을 때만 칸 밑에 경고로 알려 줍니다. 저장은 AuthProvider 에 맡깁니다.
import { useState, type FormEvent } from "react";
import { BRAND } from "@/lib/brand";
import { nicknameError, normalizeNickname } from "@/lib/nickname";
import { primaryButton } from "./ui";

type Props = {
  /** 지금 저장된 닉네임(없으면 빈칸에서 시작) */
  current: string | null;
  onSave: (nickname: string) => Promise<boolean>;
};

const text = BRAND.myPage;

export function MyNicknameForm({ current, onSave }: Props) {
  const [value, setValue] = useState(current ?? "");
  // 저장을 눌렀을 때 정해지는 경고. 다시 적기 시작하면 지웁니다
  const [warning, setWarning] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  // 저장한 닉네임(또는 다른 곳에서 바꾼 값)이 들어오면 칸을 맞춥니다. 칸을 key 로 새로 만들면 "저장했어요"까지 사라져,
  // 그리기 중에 값만 바꿉니다(React 의 "props 가 바뀌면 상태 맞추기" 방식)
  const [shown, setShown] = useState(current);
  if (current !== shown) {
    setShown(current);
    setValue(current ?? "");
  }

  const unchanged = normalizeNickname(value) === (current ?? "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problem = nicknameError(value);
    if (problem) {
      setWarning(problem);
      return;
    }
    setStatus("saving");
    setStatus((await onSave(value)) ? "saved" : "failed");
  }

  return (
    <form onSubmit={submit} className="space-y-2" noValidate>
      <label htmlFor="nickname" className="font-display text-card-title text-soil-900">
        {text.nicknameTitle}
      </label>
      <div className="flex gap-2">
        <input
          id="nickname"
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setWarning(null);
            setStatus("idle");
          }}
          placeholder={text.nicknamePlaceholder}
          autoComplete="nickname"
          aria-invalid={Boolean(warning)}
          aria-describedby={warning ? "nickname-warning" : undefined}
          className={`h-11 min-w-0 flex-1 rounded-pill border-2 bg-white px-4 text-body text-soil-900 outline-none focus:border-green-500 ${
            warning ? "border-error" : "border-soil-200"
          }`}
        />
        <button type="submit" disabled={status === "saving" || unchanged} className={`${primaryButton} h-11 px-5 text-body disabled:opacity-50`}>
          {status === "saving" ? text.saving : text.save}
        </button>
      </div>
      {warning && (
        <p id="nickname-warning" role="alert" className="text-caption text-error">
          {warning}
        </p>
      )}
      {status === "saved" && <p className="text-caption text-green-700">{text.saved}</p>}
      {status === "failed" && (
        <p role="alert" className="text-caption text-error">
          {text.saveError}
        </p>
      )}
    </form>
  );
}
