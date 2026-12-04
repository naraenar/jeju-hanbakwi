-- 007_review_photos.sql — 오롬: 리뷰 사진 보관함 (Supabase Storage)
-- Supabase 대시보드 > SQL Editor 에서 006 다음에 실행합니다. (여러 번 실행해도 안전)
-- 로컬 Docker(dev/)에는 Storage 가 없어 넣지 않습니다.
--
-- 공개 보관함(public)이라 사진 주소를 아는 사람은 누구나 볼 수 있습니다(리뷰가 모두에게 공개되므로).
-- 올리기 · 지우기는 서버(비밀 키)만 합니다. 화면용 정책(policy)을 만들지 않았으므로 화면에서는 올릴 수 없습니다.
-- 보관함도 한 장 1MB · 사진 종류만 받게 막아 둡니다(서버의 확인과 겹쳐서 한 번 더).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-photos', 'review-photos', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
