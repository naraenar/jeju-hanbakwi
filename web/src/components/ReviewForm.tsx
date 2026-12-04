"use client";

// 이 파일이 하는 일: 리뷰 쓰기 · 고치기 칸 — 글(글자 수 표시) + 사진 3칸(미리 보기 · 빼기).
// 사진은 고르자마자 브라우저에서 줄여 두고(lib/photo.ts), 올리기를 누르면 글과 함께 보냅니다.
// 글 규칙(10~500자)은 올리기를 눌렀을 때 어기면 그때 알려 줍니다(닉네임 칸과 같은 방식).
import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { ReviewDraft } from "@/lib/api";
import { BRAND } from "@/lib/brand";
import { shrinkPhoto } from "@/lib/photo";
import { photosLeft, REVIEW_MAX, reviewBodyError, type Review } from "@/lib/reviews";
import { primaryButton, secondaryButton } from "./ui";

const text = BRAND.review;

type Props = {
  /** 고칠 때의 내 리뷰 (처음 쓰면 없음) */
  initial: Review | null;
  busy: boolean;
  /** 저장. 실패하면 문구, 성공하면 null (성공하면 부모가 이 칸을 닫습니다) */
  onSave: (draft: ReviewDraft) => Promise<string | null>;
  onCancel: () => void;
};

type Added = { blob: Blob; preview: string };

export function ReviewForm({ initial, busy, onSave, onCancel }: Props) {
  const [body, setBody] = useState(initial?.body ?? "");
  const [kept, setKept] = useState<string[]>(initial?.photos ?? []);
  const [added, setAdded] = useState<Added[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const left = photosLeft(kept.length, added.length);

  // 미리 보기 주소(blob:)는 쓰고 나면 돌려줘야 메모리가 새지 않습니다
  const addedRef = useRef(added);
  useEffect(() => {
    addedRef.current = added;
  }, [added]);
  useEffect(() => () => addedRef.current.forEach((a) => URL.revokeObjectURL(a.preview)), []);

  async function pickPhotos(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setPreparing(true);
    try {
      // 남은 칸만큼만 받습니다(3장을 넘게 고르면 앞에서부터)
      const picked = Array.from(files).slice(0, left);
      const blobs = await Promise.all(picked.map(shrinkPhoto));
      setAdded((list) => [...list, ...blobs.map((blob) => ({ blob, preview: URL.createObjectURL(blob) }))]);
      if (files.length > picked.length) setError(`사진은 ${kept.length + added.length + picked.length}장까지만 넣었어요. 3장까지 올릴 수 있어요.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "사진을 넣지 못했어요.");
    } finally {
      setPreparing(false);
      if (fileRef.current) fileRef.current.value = ""; // 같은 사진을 다시 고를 수 있게
    }
  }

  function removeAdded(index: number) {
    setAdded((list) => {
      URL.revokeObjectURL(list[index].preview);
      return list.filter((_, i) => i !== index);
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const rule = reviewBodyError(body);
    if (rule) {
      setError(rule);
      return;
    }
    setError(null);
    const failed = await onSave({ body: body.trim(), keep: kept, photos: added.map((a) => a.blob) });
    if (failed) setError(failed);
  }

  return (
    <form onSubmit={submit} noValidate className="felt stitch-soil space-y-3 rounded-card bg-white p-4">
      <div>
        <textarea
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setError(null);
          }}
          maxLength={REVIEW_MAX}
          rows={5}
          placeholder={text.placeholder}
          aria-label={text.title}
          className="w-full resize-y rounded-[18px] border-2 border-soil-200 bg-white p-3 text-body text-soil-900 outline-none focus:border-green-500"
        />
        <p className="text-right text-caption tabular-nums text-soil-600">
          {body.trim().length}/{REVIEW_MAX}
        </p>
      </div>

      {/* 사진 3칸: 남길 기존 사진 → 새 사진 → (남았으면) 추가 버튼 */}
      <ul className="grid grid-cols-3 gap-2">
        {kept.map((url) => (
          <PhotoSlot key={url} src={url} onRemove={() => setKept((list) => list.filter((u) => u !== url))} />
        ))}
        {added.map((a, i) => (
          <PhotoSlot key={a.preview} src={a.preview} onRemove={() => removeAdded(i)} />
        ))}
        {left > 0 && (
          <li>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={preparing}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-photo border-2 border-dashed border-soil-300 bg-soil-100 text-caption text-soil-700 hover:border-green-500 disabled:opacity-60"
            >
              <ImagePlus size={22} aria-hidden="true" />
              {preparing ? text.preparing : `${text.addPhoto} ${kept.length + added.length}/3`}
            </button>
          </li>
        )}
      </ul>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => void pickPhotos(e.target.files)}
      />

      {error && (
        <p role="alert" className="text-caption text-error">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button type="button" onClick={onCancel} disabled={busy} className={`${secondaryButton} flex-1`}>
          {text.cancel}
        </button>
        <button type="submit" disabled={busy || preparing} className={`${primaryButton} h-11 flex-1 text-body disabled:opacity-50`}>
          {busy ? text.saving : text.save}
        </button>
      </div>
    </form>
  );
}

function PhotoSlot({ src, onRemove }: { src: string; onRemove: () => void }) {
  return (
    <li className="relative">
      <img src={src} alt="" className="aspect-square w-full rounded-photo object-cover" />
      <button
        type="button"
        onClick={onRemove}
        aria-label={text.removePhoto}
        className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-soil-900/70 text-white hover:bg-soil-900"
      >
        <X size={14} strokeWidth={3} aria-hidden="true" />
      </button>
    </li>
  );
}
