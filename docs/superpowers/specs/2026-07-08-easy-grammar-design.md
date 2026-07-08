# 세상에서 가장 쉬운 영문법 — 설계 문서 (v2)

- 작성일: 2026-07-08 (v2: 교실·그룹 + Supabase 반영)
- 상태: 설계 검토 대기 → 승인 후 구현 계획(writing-plans)으로 이관
- 대상 버전: **MVP (동명사 1개 주제, 여러 학생 + 선생님 확인까지 동작)**

> v1(집/한 기기, localStorage)에서 변경: **교실·그룹, 학생마다 자기 기기 → 진도를 공용 DB(Supabase)에 저장, 선생님 확인 화면 추가.**

---

## 1. 배경 / 목적 (왜 만드나)

아이들이 영문법을 **주제별(동명사·관계대명사 등)** 로 배우는 학습 웹앱.
각 주제마다 **설명을 읽고(추후 짧은 영상) → 여러 유형의 문제를 풀고 → 통과하면 다음 주제로** 넘어가는
마이크로러닝 구조. 최종 결과물은 **학생이 쉽게 접근하는 UI/UX의 웹앱**이며, 링크로 접속한다.

교실·그룹에서 **여러 학생이 각자 기기로** 사용하고, **진도는 공용으로 저장**되어 **선생님이 반 전체 진도를 한눈에** 본다.
첫 목표는 전체 코스가 아니라 **주제 1개(동명사)를 여러 학생 + 선생님 확인까지 끝까지 동작**하게 만드는 것(MVP).

## 2. 확정된 요구사항 (브레인스토밍 결과)

| 항목 | 결정 |
|---|---|
| 사용 대상 | **교실·그룹의 여러 학생**, **각자 자기 기기** |
| 진도 저장 | **공용 DB(Supabase)** 에 학생별 저장. 어느 기기에서 접속해도 자기 진도 유지 |
| 선생님 | **반 전체 진도 확인 화면**(읽기 전용 표) 필요 |
| 로그인 | **간단 방식**: 반 코드 + 이름 (이메일/비밀번호 없음). 저장 데이터는 이름·점수뿐(민감정보 없음) |
| 콘텐츠 형태 | **텍스트 설명 중심**. 영상은 나중에 각 주제에 링크만 추가(구조상 대비) |
| 문제 형식 | **여러 유형 혼합** — 객관식(mcq) + 빈칸(fill) + 순서맞추기(order) |
| MVP 범위 | **주제 딱 1개(동명사)** 를 끝까지 (학생 접속 + 진도 저장 + 선생님 보기 포함) |
| 대상 연령 | 중등 이상(14세~) → 문법 용어·시험형 문제 소화. UI는 **깔끔·집중형** |
| 프론트엔드 | **React (Vite) + Tailwind CSS** |
| 백엔드 | **Supabase** (호스팅 Postgres + 자동 API, 서버 코드 없음) |
| 배포 | 프론트: Vercel · 데이터: Supabase(클라우드) |

## 3. 아키텍처

```
[학생 각자 기기] ── React 앱(Vite+Tailwind, Vercel 배포)
        │  ▲  설명 읽기 · 문제 풀기
        ▼  │  진도 읽기/쓰기 (supabase-js)
   [Supabase]  Postgres DB  ── students / progress 테이블
        ▲
        │  반 전체 진도 읽기
[선생님 기기] ── /teacher 화면(같은 앱 내, 읽기 전용 표)
```

- 프론트와 데이터가 분리. 앱은 `supabase-js` 클라이언트로 DB에 직접 읽고 쓴다(별도 서버 없음).
- 콘텐츠(문법 설명·문제)는 DB가 아니라 **앱 안 JSON 파일**로 둔다(콘텐츠는 자주 안 바뀌고 버전관리에 유리).

## 4. 데이터 모델

### 4-1. 콘텐츠 (앱 내 JSON, 주제당 1파일) — `src/data/gerund.json`
```jsonc
{
  "id": "gerund",
  "title": "동명사 (Gerund)",
  "lesson": [
    { "type": "text",    "text": "동사에 -ing를 붙여 '명사'처럼 쓰는 것" },
    { "type": "example", "en": "I enjoy reading books.", "ko": "나는 책 읽기를 즐긴다." },
    { "type": "tip",     "text": "enjoy·finish·mind 뒤엔 동명사!" },
    { "type": "video",   "url": "" }
  ],
  "questions": [
    { "id": "q1", "type": "mcq",  "prompt": "I enjoy ___ soccer.",
      "choices": ["play","playing","to play","played"], "answer": "playing",
      "explain": "enjoy 뒤에는 동명사(-ing)." },
    { "id": "q2", "type": "fill", "prompt": "She finished (do) her homework.",
      "answer": ["doing"], "explain": "finish 뒤에는 동명사." },
    { "id": "q3", "type": "order", "prompt": "단어를 배열해 문장 완성",
      "tokens": ["Reading","is","fun"], "answer": ["Reading","is","fun"],
      "explain": "동명사가 주어로 쓰였어요." }
  ],
  "passScore": 0.7
}
```

### 4-2. Supabase 테이블 (학생·진도)
```
students
  id          uuid  (PK, 기본값 gen_random_uuid())
  class_code  text  (반 코드)
  name        text  (학생 이름)
  created_at  timestamptz (기본 now())
  UNIQUE(class_code, name)          -- 같은 반에 같은 이름 1명

progress
  id          uuid  (PK)
  student_id  uuid  (FK → students.id)
  topic_id    text  ("gerund")
  completed   bool
  best_score  numeric  (0~1)
  last_attempt timestamptz
  UNIQUE(student_id, topic_id)      -- 학생 1명당 주제 1행 (upsert)
```

- **학생 진도 저장**: 퀴즈 통과/시도 시 `(student_id, topic_id)` 기준 **upsert**.
- **선생님 보기**: `progress`를 `students`와 조인해 `class_code = 입력값`으로 조회 → 학생 × 주제 표.

## 5. 화면 흐름 (UX)

**학생**
```
[접속: 반 코드 + 이름]  →  [홈: 주제 카드]  →  [레슨: 설명]  →  [퀴즈: 유형별]  →  [결과: 점수·통과]
  이름으로 student 조회/생성      완료✓/잠금🔒        문제 풀기 버튼      진행바+즉시채점      통과 시 DB 저장 → 홈
```
**선생님**
```
[/teacher: 반 코드 입력]  →  [진도 표: 학생 × 주제(완료/점수)]   (읽기 전용, 새로고침으로 갱신)
```

- 대상이 중등+라 **깔끔·집중형** UI. 큰 버튼, 명확한 정답/오답 피드백, 진행바.
- 결과 화면: 통과(`passScore` 이상)면 축하 + 다음 주제(“준비 중 🔒” 카드로 잠금 시연), 미달이면 “다시 풀기”.

## 6. 컴포넌트 / 모듈 구조

```
App                    현재 화면(view) + 로그인한 학생 + 진도 상태 관리
├─ IdentifyScreen      반 코드 + 이름 입력 → student 조회/생성
├─ HomeScreen          주제 카드 목록(완료/잠금 배지)
├─ LessonScreen        lesson 블록 렌더 + "문제 풀기" 버튼
├─ QuizScreen          questions 순회 + 진행바 + 점수 집계
│   └─ QuestionCard    type에 따라 분기 렌더
│       ├─ MCQ / FillBlank / OrderTokens
├─ ResultScreen        점수·통과 여부·재도전/다음
└─ TeacherDashboard    반 코드 입력 → 반 전체 진도 표(읽기 전용)
lib/supabase.js         supabase 클라이언트 생성(1곳에 격리)
lib/students.js         student 조회/생성
lib/progress.js         진도 조회·upsert (DB 접근을 전부 감쌈)
data/gerund.json        주제 콘텐츠
```

각 유닛의 책임:
- `App`: 화면 상태·로그인 학생·진도 소유. 자식엔 props로 전달.
- `QuestionCard`: `type` 하나만 보고 하위 컴포넌트에 위임(새 유형은 여기만 확장).
- `lib/*.js`: Supabase 접근을 전부 감싼다. 화면 컴포넌트는 이 함수만 호출(교체·테스트 쉬움).

## 7. 진도 · 잠금 로직

- 퀴즈 통과(정답률 ≥ `passScore`) 시 `progress` upsert: `completed=true`, `best_score` 갱신.
- 잠금 규칙: `주제[n]`은 `주제[n-1].completed`일 때 열림. MVP는 1주제 + “준비 중” 카드로 규칙만 시연.

## 8. 보안 / 에러 / 엣지 케이스

- **보안 수위(의도적으로 가볍게)**: 이메일/비번 없음. 반 코드+이름만으로 식별 → 같은 반 코드를 아는 사람은 이름 사칭 가능. 저장 데이터가 이름·문법 점수뿐(민감정보 없음)이라 교실용으론 수용. Supabase **RLS 활성화**로 `students/progress`에 select·insert·upsert만 허용, delete 차단. (본격 계정·인증은 v3 이후.)
- **비밀키 관리**: Supabase URL·anon key는 `.env`(VITE_ 접두사). `.env`·`node_modules`는 `.gitignore`.
- 네트워크/DB 오류 → 친절한 안내(“연결이 잠깐 끊겼어요, 다시 시도”). 저장 실패 시 재시도 버튼.
- 콘텐츠 JSON 로드 실패 → 에러 화면.
- 빈칸 채점: `trim`+소문자 정규화 후 비교, `answer` 배열로 복수 정답 허용.
- 순서 맞추기: 토큰 순서가 `answer`와 정확히 일치할 때만 정답.
- 문제 미응답 방지: **모든 문제에 답해야 “제출” 버튼 활성화**. 안 푼 문제는 회색 표시.

## 9. 검증 방법 (구현 후)

1. `npm run dev` → **학생 A**로 접속(반 코드+이름) → 동명사 **설명→3유형 문제→통과→DB 저장**까지 플레이.
2. **오답 케이스**(정답률 < passScore → 재도전)와 **통과 케이스** 둘 다 확인.
3. 다른 브라우저에서 **학생 B**로 접속 → 각자 진도가 **따로** 저장되는지 확인.
4. `/teacher`에서 반 코드 입력 → A·B 진도가 **표에 함께** 보이는지 확인.
5. 학생 A로 **다른 기기(다시 접속)** 시 진도 유지 확인.
6. `npm run build` 성공 → **Vercel 배포** + Supabase 연결로 실제 링크에서 동일 동작 확인.

## 10. 프로젝트 위치 / 설정

- 루트: `/mnt/c/Users/user/OneDrive/claude/easy-grammar/`
- 이 문서: `docs/superpowers/specs/2026-07-08-easy-grammar-design.md`
- 필요 계정: **Supabase 무료 프로젝트 1개**(구현 단계에서 생성, URL·anon key를 `.env`에).

## 11. 범위 밖 (YAGNI — 지금 안 함)

- 이메일/비밀번호 로그인, 선생님 계정 인증(간단 반 코드로 대체)
- 영상 제작(구조상 `video` 블록만 준비)
- 주제 2개 이상(1개 완성 후 콘텐츠 복제로 확장)
- 학생 명단 사전 등록·관리 UI(첫 접속 시 자동 생성으로 대체)
- 실시간 동기화, 문제 자동 생성, 통계 그래프 등
```
