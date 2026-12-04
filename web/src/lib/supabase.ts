// Supabase 는 "구글 로그인"에만 씁니다. 데이터는 전부 API 서버를 거칩니다.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
// 공개 키. Supabase 대시보드는 지금 "Publishable key"(sb_publishable_...)를 주고, 예전 프로젝트는 "anon" 키를 줍니다. 둘 다 받습니다.
// (NEXT_PUBLIC_ 변수는 빌드할 때 글자 그대로 바뀌므로 이름을 하나씩 직접 적어야 합니다)
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** 설정 값이 둘 다 있으면 true. 없으면 로그인 기능만 꺼지고 사이트는 그대로 동작합니다. */
export const supabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

/** 브라우저에서만 부르세요. 설정이 비어 있으면 null. */
export function getSupabase(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  if (!client) client = createClient(url, anonKey);
  return client;
}
