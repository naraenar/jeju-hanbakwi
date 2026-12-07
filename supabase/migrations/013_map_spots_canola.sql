-- 013_map_spots_canola.sql — 지도 추천 그림에 유채꽃(canola) 더하기
-- 011 의 art 검사(check)를 다시 만듭니다. 그림 목록은 서버 schemas.MapSpotArt · 웹 lib/map-spots.ts 와 같아야 합니다.
-- 여러 번 실행해도 안전합니다.
alter table public.map_spots drop constraint if exists map_spots_art_check;
alter table public.map_spots
  add constraint map_spots_art_check check (art in ('grass', 'horse', 'camellia', 'canola', 'plane'));
