# 세상에서 가장 쉬운 영문법 — 설계 문서 (v1)

- 작성일: 2026-07-08
- 상태: 설계 승인 대기 → 승인 후 구현 계획(writing-plans)으로 이관
- 대상 버전: **MVP (동명사 1개 주제, 끝까지 동작)**

---

## 1. 배경 / 목적 (왜 만드나)

아이들이 영문법을 **주제별(동명사·관계대명사 등)** 로 배우는 학습 웹앱을 만든다.
각 주제마다 **설명을 읽고(추후 짧은 영상 시청) → 여러 유형의 문제를 풀고 → 통과하면 다음 주제로** 넘어가는
마이크로러닝 구조다. 최종 결과물은 **아이가 쉽게 접근하는 UI/UX를 가진 웹앱**이며, 링크 하나로 접속한다.

첫 목표는 완벽한 전체 코스가 아니라, **주제 1개(동명사)를 처음부터 끝까지 동작하게** 만드는 것(MVP)이다.
1개가 끝까지 되면 나머지 주제는 콘텐츠 파일을 복제·교체하는 것으로 빠르게 확장한다.

## 2. 확정된 요구사항 (브레인스토밍 결과)

| 항목 | 결정 |
|---|---|
| 사용 대상 | 집에서, 한 기기. 로그인/계정 없음 |
| 진도 저장 | 그 기기 브라우저(localStorage). 새로고침·재방문 시 유지 |
| 콘텐츠 형태 | **텍스트 설명 중심**. 영상은 나중에 각 주제에 링크만 추가(구조상 미리 대비) |
| 문제 형식 | **여러 유형 혼합** — 객관식(mcq) + 빈칸(fill) + 순서맞추기(order) |
| MVP 범위 | **주제 딱 1개(동명사)** 를 끝까지 |
| 대상 연령 | 중등 이상(14세~) → 문법 용어·시험형 문제 소화 가능. UI는 유아틱하지 않게 **깔끔·집중형** |
| 구현 방식 | **React (Vite)** |
| 스타일 | **Tailwind CSS** |
| 배포 | Vercel |

## 3. 기술 스택

| 항목 | 선택 | 비고 |
|---|---|---|
| 빌드 | **Vite + React (JSX, TypeScript 미사용)** | 초보 친화, 표준 |
| 스타일 | **Tailwind CSS** | 유틸리티 클래스로 빠르고 일관된 UI |
| 화면 전환 | **상태 기반**(React state) | 주제 1개엔 라우터 불필요. 주제 확장 시 react-router 도입 |
| 진도 저장 | **localStorage** (`lib/progress.js`에 격리) | 백엔드 없음 |
| 배포 | **Vercel** | 정적 빌드 산출물 배포 |

## 4. 데이터 모델 (핵심)

주제 하나 = JSON 파일 하나. 콘텐츠를 코드에서 분리해, 새 주제는 파일 복제 후 내용만 교체한다.
`src/data/gerund.json`:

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
      "choices": ["play", "playing", "to play", "played"], "answer": "playing",
      "explain": "enjoy 뒤에는 동명사(-ing)." },
    { "id": "q2", "type": "fill", "prompt": "She finished (do) her homework.",
      "answer": ["doing"], "explain": "finish 뒤에는 동명사." },
    { "id": "q3", "type": "order", "prompt": "단어를 배열해 문장 완성",
      "tokens": ["Reading", "is", "fun"], "answer": ["Reading", "is", "fun"],
      "explain": "동명사가 주어로 쓰였어요." }
  ],
  "passScore": 0.7
}
```

**블록 타입(lesson)**: `text` / `example`(en+ko) / `tip` / `video`(url이 비면 렌더 안 함).
**문제 타입(questions)**: `mcq`(choices+answer) / `fill`(answer 배열=허용 정답) / `order`(tokens+answer).

**진도 저장 형태(localStorage 키: `easy-grammar-progress`)**:
```json
{ "gerund": { "completed": true, "bestScore": 0.9, "lastAttempt": "2026-07-08" } }
```

## 5. 화면 흐름 (UX)

```
[홈: 주제 카드]  →  [레슨: 설명 읽기]  →  [퀴즈: 유형별 문제]  →  [결과: 점수·통과]
   완료✓/잠금🔒        "문제 풀기" 버튼      진행바 + 즉시 채점       통과 시 진도 저장 → 홈
```

- 대상이 중등+라 **깔끔·집중형** UI. 큰 버튼, 명확한 정답/오답 피드백, 진행바.
- 결과 화면: 통과(`passScore` 이상)면 축하 + 다음 주제(“준비 중 🔒” 카드로 잠금 개념 시연), 미달이면 “다시 풀기”.

## 6. 컴포넌트 구조

```
App                  현재 화면(view) + 진도 상태 관리
├─ HomeScreen        주제 카드 목록(완료/잠금 배지)
├─ LessonScreen      lesson 블록 렌더 + "문제 풀기" 버튼
├─ QuizScreen        questions 순회 + 진행바 + 점수 집계
│   └─ QuestionCard  type에 따라 분기 렌더
│       ├─ MCQ         객관식(보기 탭 선택)
│       ├─ FillBlank   빈칸(trim+소문자 정규화 후 채점, 허용정답 배열)
│       └─ OrderTokens 순서 맞추기(토큰 배열)
└─ ResultScreen      점수·통과 여부·재도전/다음
lib/progress.js       localStorage 읽기/쓰기 (한 곳에 격리)
data/gerund.json      주제 콘텐츠
```

각 유닛의 책임:
- `App`: 어떤 화면을 보여줄지(view state)와 진도(progress)를 소유. 자식엔 props로 전달.
- `QuestionCard`: `type` 하나만 보고 알맞은 하위 컴포넌트로 위임(개방-폐쇄: 새 유형 추가 시 여기만 확장).
- `lib/progress.js`: localStorage 접근을 전부 감싼다(읽기/쓰기/폴백). 다른 코드는 이 함수만 호출.

## 7. 진도 · 잠금 로직

- 퀴즈 통과(정답률 ≥ `passScore`) 시 `progress[주제id].completed = true`, `bestScore` 갱신 → localStorage 저장.
- 잠금 규칙: `주제[n]`은 `주제[n-1].completed`일 때 열림. MVP는 주제 1개 + “준비 중” 카드로 규칙만 시연.

## 8. 에러 / 엣지 케이스

- localStorage 접근 불가/차단 → 인메모리 폴백으로 조용히 진행(세션 내 진도 유지, 경고 로그).
- 콘텐츠 JSON 로드 실패 → 친절한 에러 화면(“콘텐츠를 불러오지 못했어요”).
- 빈칸 채점: `trim` + 소문자 정규화 후 비교, `answer` 배열로 복수 정답 허용(철자·대소문자 관대).
- 순서 맞추기: 토큰 순서가 `answer`와 정확히 일치할 때만 정답.
- 문제 미응답 방지: **모든 문제에 답해야 “제출” 버튼이 활성화**된다(빈 채점 방지). 안 푼 문제는 회색으로 표시.

## 9. 검증 방법 (구현 후)

1. `npm run dev` → 동명사 주제를 **설명 → 3유형 문제 → 통과 → 진도저장**까지 끝까지 플레이.
2. **오답 케이스**(정답률 < passScore → 재도전)와 **통과 케이스** 둘 다 확인.
3. 새로고침 후 홈에서 **완료 배지 유지** 확인.
4. `npm run build` 성공 → **Vercel 배포** 후 실제 링크에서 동일 동작 확인.

## 10. 프로젝트 위치

- 루트: `/mnt/c/Users/user/OneDrive/claude/easy-grammar/` (코스 워크스페이스와 분리, Windows에서 찾기 쉬움)
- 이 문서: `docs/superpowers/specs/2026-07-08-easy-grammar-design.md`

## 11. 범위 밖 (YAGNI — 지금 안 함)

- 학생별 계정·로그인·서버 진도 동기화(집 한 기기 전제)
- 영상 제작(구조상 `video` 블록만 준비, 링크는 나중에)
- 주제 2개 이상(1개 완성 후 복제로 확장)
- 라우팅 라이브러리, 상태관리 라이브러리(현 규모엔 불필요)
```
