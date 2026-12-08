-- 008_oreums_status.sql — 공공데이터 "제주특별자치도_오름현황" 원본 그대로의 oreum 테이블
-- Supabase 대시보드 > SQL Editor 에서 실행한 뒤 supabase/seed_oreums_status.sql 로 값을 넣습니다. (여러 번 실행해도 안전)
--
-- 왜: 우리가 가공한 열 없이 공공데이터의 열과 타입(컬럼정의서)만 둡니다. 기존 oreums 테이블은 건드리지 않습니다.
--     열 이름은 컬럼정의서의 "항목명(영문)" 을 snake_case 로 옮겼고, 타입 · 길이도 정의서 그대로입니다.

create table if not exists public.oreum (
  no                int         primary key,  -- 연번 (No). 정의서는 문자형이지만 숫자 순서로 정렬되도록 int
  name              varchar(18) not null,     -- 오름명 (Name)
  city              varchar(8)  not null,     -- 행정시 (Si). oreums 와 맞춰 city
  address           varchar(46) not null,     -- 소재지 (Address)
  height_difference varchar(3)  not null,     -- 비고 (The height difference), m
  altitude          varchar(6)  not null,     -- 표고 (Altitude), m
  area              numeric(7)  not null,     -- 면적 (Area), ㎡
  shape             varchar(18) not null,     -- 형태 (Shape)
  criteria_date     char(10)    not null      -- 데이터기준일자 (Criteria Date), YYYY-MM-DD
);

-- 이미 문자형(varchar)으로 만들어 둔 테이블도 숫자형으로 바꿉니다. (이미 int 여도 안전)
alter table public.oreum alter column no type int using no::int;

-- 위도 · 경도: 오름현황에는 없어서 아래 순서로 같은 오름을 찾아 넣습니다. 모르면 null.
--   1) 서귀포시_이용가능오름현황(2025-08-05) → 제주오름요약설명(2021-11-30)
--      같은 오름 판단: 이름이 같고 리·동이 같은 곳. 이름이 하나뿐이면 행정시만 같아도 같은 오름으로 봄.
--   2) OpenStreetMap 봉우리: 이름이 같고 표고 20m 안인 곳이 딱 한 곳
--   3) 소재지가 똑같은 다른 오름의 위치 (정상 위치가 아닌 임시 값)
--   4) 그래도 빈 곳: 공공데이터와 이름 표기만 다른 곳 (따라비오름 = 따라비 등, 리·동까지 같을 때)
--   5) 위키데이터(CC0): 이름이 같고 같은 리·동의 다른 오름과 3km 안인 4곳 (과오름 · 산굼부리 · 장자오름 · 해안동 눈오름)
--   출처(© OpenStreetMap contributors 등)는 DB 가 아니라 웹 지도 아래에 적습니다.
--   원본 소수 자릿수가 파일마다 달라(7~8자리) 자릿수를 정하지 않은 numeric 으로 둡니다.
alter table public.oreum add column if not exists latitude  numeric;  -- 위도
alter table public.oreum add column if not exists longitude numeric;  -- 경도
comment on column public.oreum.latitude  is '위도';
comment on column public.oreum.longitude is '경도';
-- 앞서 만들어 둔 출처 열은 쓰지 않으므로 지웁니다. (없어도 안전)
alter table public.oreum drop column if exists location_source;

-- 행정시 열 이름을 si → city 로 (oreums 와 같게). 이미 city 면 건너뜀.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'oreum' and column_name = 'si') then
    alter table public.oreum rename column si to city;
  end if;
end $$;

-- oreums 에서 가져오는 열: 공공데이터에 없는 우리 분류라 비워 둘 수 있게 null 허용
--   region : 시 + 읍·면·동 (예: 제주시 구좌읍)
--   side   : 섬 안의 쪽 — 동 · 서 · 남 · 북 · 중산간 (oreums.area. oreum.area 는 면적이라 이름을 바꿈)
alter table public.oreum add column if not exists region text;
alter table public.oreum add column if not exists side   text;
comment on column public.oreum.region is '시 + 읍·면·동 (oreums.region)';
comment on column public.oreum.side   is '섬 안의 쪽: 동 · 서 · 남 · 북 · 중산간 (oreums.area)';

-- 설명(100자 안팎): 제주오름요약설명의 설명 원문, 없으면 오름현황의 사실(소재지 · 형태 · 비고 · 표고 · 면적)로 만든 문장
alter table public.oreum add column if not exists description text;
comment on column public.oreum.description is '오름 설명 (제주오름요약설명 · 오름현황)';

-- 주차장 · 화장실: 서귀포시_이용가능오름현황의 Y/N → true/false. 그 자료에 없는 오름은 모름(null)
alter table public.oreum add column if not exists parking boolean;
alter table public.oreum add column if not exists toilet  boolean;
comment on column public.oreum.parking is '주차장 있음 (서귀포시_이용가능오름현황, 모르면 null)';
comment on column public.oreum.toilet  is '화장실 있음 (서귀포시_이용가능오름현황, 모르면 null)';

-- 사진 주소: 쓸 수 있는 사진이 생기면 넣습니다. 없으면 null
--   (제주특별자치도_관내_관광지_이미지데이터 2023-01-26 의 주소는 서버 도메인이 없어져 넣지 않음)
alter table public.oreum add column if not exists image_url text;
comment on column public.oreum.image_url is '사진 주소 (없으면 null)';

comment on table  public.oreum is '제주특별자치도_오름현황 (공공데이터포털, 기준일 2025-12-31) 원본';
comment on column public.oreum.no                is '연번';
comment on column public.oreum.name              is '오름명';
comment on column public.oreum.city              is '행정시';
comment on column public.oreum.address           is '소재지';
comment on column public.oreum.height_difference is '비고(m)';
comment on column public.oreum.altitude          is '표고(m)';
comment on column public.oreum.area              is '면적(㎡)';
comment on column public.oreum.shape             is '형태';
comment on column public.oreum.criteria_date     is '데이터기준일자';

-- 보안: 003 과 같이 RLS 를 켜고 정책을 만들지 않습니다. 우리 서버(service_role)만 읽습니다.
alter table public.oreum enable row level security;
revoke all on public.oreum from anon, authenticated;
grant  all on public.oreum to service_role;
