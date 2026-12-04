// 이 파일이 하는 일: 리뷰 한 개 — 쓴 사람(아이콘 · 닉네임) · 날짜 · 글 · 사진(최대 3장).
// 사진을 누르면 새 탭에서 크게 봅니다. 내 리뷰면 아래에 고치기 · 지우기 칸(children)을 붙입니다.
import type { ReactNode } from "react";
import { BRAND } from "@/lib/brand";
import { isEdited, type Review } from "@/lib/reviews";
import { summitDateText } from "@/lib/summits";
import { ProfileIcon } from "./ProfileIcon";

const text = BRAND.review;

type Props = {
  review: Review;
  mine?: boolean;
  /** 주면 쓴 사람(아이콘 · 닉네임) 대신 이 제목을 보여 줍니다 — 마이페이지 목록은 다 내 것이라 오름 이름을 씀 */
  heading?: ReactNode;
  children?: ReactNode;
};

export function ReviewCard({ review, mine = false, heading, children }: Props) {
  return (
    <article className={`rounded-card p-4 ${mine ? "felt stitch-soil bg-green-100" : "bg-soil-100"}`}>
      <header className="flex items-center gap-2.5">
        {!heading && <ProfileIcon icon={review.profileIcon} size={36} />}
        <div className="min-w-0">
          <p className="truncate font-display text-body text-soil-900">
            {heading ?? review.nickname}
            {mine && !heading && <span className="ml-1.5 rounded-pill bg-white px-2 py-0.5 text-caption text-green-800">{text.mine}</span>}
          </p>
          {/* 날짜는 한국 시각으로(완등 날짜와 같은 모양) */}
          <p className="text-caption text-soil-600">
            {summitDateText(review.createdAt)}
            {isEdited(review) && ` · ${text.edited}`}
          </p>
        </div>
      </header>

      {/* 줄바꿈을 그대로 보여 줍니다 */}
      <p className="mt-2.5 whitespace-pre-line break-words text-body text-soil-800">{review.body}</p>

      {review.photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2">
          {review.photos.map((url, i) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-photo">
                <img src={url} alt={text.photoAlt(review.nickname, i + 1)} loading="lazy" className="aspect-square w-full object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {children}
    </article>
  );
}
