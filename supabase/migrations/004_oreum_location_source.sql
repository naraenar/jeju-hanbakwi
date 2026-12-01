-- 004_oreum_location_source.sql — 오름 위치(위도·경도)를 어디서 가져왔는지 적는 칸
-- Supabase 대시보드 > SQL Editor 에서 003 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 왜: 공공데이터에 위치가 없는 오름은 OpenStreetMap 에서 채웁니다. OSM 위치는 화면에 출처를 적어야 하고,
--     나중에 더 정확한 공공데이터 위치가 생기면 OSM · 직접 넣은 값만 골라 바꿀 수 있어야 합니다.
--   public : 공공데이터 (오름요약설명 · 서귀포시 이용가능오름현황)
--   osm    : OpenStreetMap 봉우리 (이름이 같고 높이가 표고와 20m 안으로 맞는 곳)
--   manual : 어디에도 없어 우리가 넣은 대략의 위치
--   null   : 위치 없음

alter table public.oreums add column if not exists location_source text
  check (location_source in ('public', 'osm', 'manual'));
