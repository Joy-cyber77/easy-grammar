import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.warn('Supabase 환경변수(.env)가 비어 있습니다. VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 확인하세요.');
}

// .env가 아직 없어도 앱이 흰 화면으로 죽지 않게 안전한 기본값 사용(실제 DB 호출은 실패 → 화면에서 친절히 안내).
export const supabase = createClient(url || 'http://localhost:54321', key || 'anon-placeholder');
