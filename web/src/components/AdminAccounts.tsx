"use client";

// 이 파일이 하는 일: 관리자 화면의 "관리자 계정" 칸 — 주인 · 관리자 목록, 이메일로 넣기, 줄마다 빼기(한 번 더 물음).
// 상태와 저장은 hooks/useAdminAccounts.ts. 주인과 나 자신은 뺄 수 없어 빼기 버튼을 두지 않습니다(서버도 막음).
import { useState } from "react";
import { Crown, RotateCw, UserPlus } from "lucide-react";
import { useAdminAccounts } from "@/hooks/useAdminAccounts";
import { isEmailLike, normalizeEmail } from "@/lib/admin";
import { BRAND } from "@/lib/brand";
import { primaryButton, secondaryButton } from "./ui";

const text = BRAND.admin.accounts;

type Props = {
  token: string;
  /** 지금 로그인한 나 (빼기 버튼을 숨김) */
  me: string;
};

export function AdminAccounts({ token, me }: Props) {
  const accounts = useAdminAccounts(token);
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const myEmail = normalizeEmail(me);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isEmailLike(email)) {
      setFormError(text.invalid);
      return;
    }
    const failed = await accounts.add(normalizeEmail(email));
    setFormError(failed);
    if (!failed) setEmail("");
  }

  async function remove(target: string) {
    const failed = await accounts.remove(target);
    setRemoveError(failed);
    if (!failed) setAsking(null);
  }

  let list: React.ReactNode;
  if (accounts.status === "loading") {
    list = (
      <p aria-busy="true" className="animate-pulse rounded-card bg-soil-100 p-4 text-center text-caption text-soil-600">
        {text.loading}
      </p>
    );
  } else if (accounts.status === "error") {
    list = (
      <div className="space-y-2 rounded-card bg-soil-100 p-4 text-center">
        <p role="alert" className="text-caption text-error">{accounts.error}</p>
        <button type="button" onClick={accounts.retry} className={`${secondaryButton} h-10 text-caption`}>
          <RotateCw size={14} aria-hidden="true" />
          {BRAND.admin.retry}
        </button>
      </div>
    );
  } else {
    list = (
      <ul className="space-y-2">
        <li className="flex items-center gap-2 rounded-pill bg-green-100 px-4 py-2 text-body text-soil-900">
          <Crown size={16} aria-hidden="true" className="shrink-0 text-green-800" />
          <span className="min-w-0 flex-1 truncate">{accounts.owner}</span>
          <span className="shrink-0 text-caption text-green-800">{text.owner}</span>
        </li>
        {accounts.admins.length === 0 && <li className="px-4 py-2 text-caption text-soil-600">{text.empty}</li>}
        {accounts.admins.map((admin) => (
          <li key={admin.email} className="rounded-card bg-soil-100 px-4 py-2">
            <div className="flex items-center gap-2 text-body text-soil-900">
              <span className="min-w-0 flex-1 truncate">{admin.email}</span>
              {admin.email === myEmail ? (
                <span className="shrink-0 text-caption text-soil-600">{text.me}</span>
              ) : (
                asking !== admin.email && (
                  <button
                    type="button"
                    onClick={() => {
                      setRemoveError(null);
                      setAsking(admin.email);
                    }}
                    className="shrink-0 rounded-pill px-3 py-1 font-display text-caption text-error hover:bg-white"
                  >
                    {text.remove}
                  </button>
                )
              )}
            </div>
            {admin.addedBy && <p className="text-caption text-soil-500">{text.addedBy(admin.addedBy)}</p>}
            {asking === admin.email && (
              <div className="mt-2 space-y-2">
                <p className="text-caption text-soil-800">{text.removeAsk(admin.email)}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAsking(null)} disabled={accounts.busy} className={`${secondaryButton} h-10 flex-1 text-caption`}>
                    {BRAND.review.removeNo}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(admin.email)}
                    disabled={accounts.busy}
                    className="h-10 flex-1 rounded-pill bg-error font-display text-caption text-white hover:opacity-90 disabled:opacity-60"
                  >
                    {text.remove}
                  </button>
                </div>
                {removeError && (
                  <p role="alert" className="text-caption text-error">
                    {removeError}
                  </p>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-card-title text-soil-900">{text.title}</h2>
        <p className="mt-1 text-caption text-soil-600">{text.help}</p>
      </div>
      {list}
      <form onSubmit={submit} className="space-y-2" noValidate>
        <label htmlFor="admin-email" className="text-caption text-soil-800">
          {text.addLabel}
        </label>
        <div className="flex gap-2">
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFormError(null);
            }}
            placeholder="name@gmail.com"
            autoComplete="off"
            aria-describedby={formError ? "admin-email-error" : undefined}
            className="h-11 min-w-0 flex-1 rounded-pill border-2 border-soil-200 bg-white px-4 text-body text-soil-900 outline-none focus:border-green-500"
          />
          <button type="submit" disabled={accounts.busy || accounts.status !== "ready" || !email.trim()} className={`${primaryButton} h-11 px-5 text-body disabled:opacity-50`}>
            <UserPlus size={18} aria-hidden="true" />
            {text.add}
          </button>
        </div>
        {formError && (
          <p id="admin-email-error" role="alert" className="text-caption text-error">
            {formError}
          </p>
        )}
      </form>
    </div>
  );
}
