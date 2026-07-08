# 세상에서 가장 쉬운 영문법

교실용 영문법 학습 웹앱 (React + Vite + Tailwind + Supabase).
학생이 주제별로 설명을 읽고 여러 유형의 문제를 풀어 통과하면 진도가 공용 DB에 저장되고, 선생님이 반 전체 진도를 확인합니다. (MVP: 동명사 1주제)

## 개발 시작

1. `npm install`
2. `.env.example`를 `.env`로 복사하고 Supabase URL / anon key 입력
3. Supabase의 SQL Editor에서 `supabase/schema.sql` 실행 (테이블 + RLS 생성)
4. `npm run dev` → http://localhost:5173

## 스크립트

- `npm run dev` — 개발 서버
- `npm test` — 단위 테스트 (Vitest)
- `npm run build` — 프로덕션 빌드
- `npm run preview` — 빌드 결과 미리보기

## 배포 (Vercel)

1. Vercel에 이 저장소 연결 (Framework: Vite 자동 감지)
2. 환경변수 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 설정
3. Deploy — `vercel.json`이 `/teacher` 등 모든 경로를 SPA로 라우팅

## 사용

- **학생**: `/` 에서 반 코드 + 이름으로 접속 → 주제 학습 → 문제 → 통과 시 진도 저장
- **선생님**: `/teacher` 에서 반 코드로 반 전체 진도 확인

## 콘텐츠 추가

주제 = `src/data/<주제>.json` 파일 하나. `gerund.json`을 복사해 내용만 바꾼 뒤
`src/lib/content.js`의 `TOPICS` 배열에 추가하면 됩니다.

## 알려진 한계 (MVP 범위)

- **인증이 가벼움**: 반 코드 + 이름만으로 식별(비밀번호 없음). 저장 데이터는 이름·문법 점수뿐입니다.
- **반 코드는 대소문자 무시**(소문자 정규화)하지만, **학생 이름은 대소문자를 구분**합니다 → 학생은 매번 이름을 같은 형태로 입력해야 진도가 이어집니다.
- **데이터가 반 간 완전히 격리되지는 않음**: 공개 anon 키로 접근하므로 기술적으로는 다른 반 데이터도 조회 가능합니다. 소규모 파일럿에는 괜찮지만, 정식 운영 시에는 계정 인증(Supabase Auth) + RLS 강화를 권장합니다.
