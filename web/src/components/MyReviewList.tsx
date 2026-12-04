// 이 파일이 하는 일: 마이페이지 "내 리뷰" 탭 — 최신순으로 리뷰 카드. 다 내 것이라 쓴 사람 대신 오름 이름을 제목으로.
import { BRAND } from "@/lib/brand";
import type { WithOreum } from "@/lib/my-lists";
import type { Review } from "@/lib/reviews";
import { ReviewCard } from "./ReviewCard";

export function MyReviewList({ reviews }: { reviews: WithOreum<Review>[] }) {
  if (reviews.length === 0) return <p className="py-6 text-center text-body text-soil-600">{BRAND.myPage.reviewsEmpty}</p>;
  return (
    <ul className="space-y-3">
      {reviews.map((r) => (
        <li key={r.id}>
          <ReviewCard review={r} heading={r.oreumName} />
        </li>
      ))}
    </ul>
  );
}
