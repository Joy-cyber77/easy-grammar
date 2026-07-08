# 세상에서 가장 쉬운 영문법 (MVP) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 교실의 여러 학생이 각자 기기로 "동명사" 문법을 설명 읽고 여러 유형 문제를 풀어 통과하면 진도가 공용 DB에 저장되고, 선생님이 반 전체 진도를 확인하는 웹앱 MVP를 만든다.

**Architecture:** React(Vite)+Tailwind 프론트엔드가 `supabase-js`로 Supabase(Postgres)에 학생·진도를 직접 읽고 쓴다(별도 서버 없음). 문법 콘텐츠는 앱 내 JSON. 채점·잠금 등 순수 로직은 유닛 테스트(TDD)로, DB·화면 통합은 수동 검증으로 확인한다.

**Tech Stack:** React 18, Vite 5, Tailwind CSS 3, @supabase/supabase-js 2, Vitest + React Testing Library.

## Global Constraints

- 프로젝트 루트: `/mnt/c/Users/user/OneDrive/claude/easy-grammar/` (모든 경로는 이 루트 기준)
- 모듈 시스템: ESM (`package.json`에 `"type": "module"`). 모든 설정/소스는 `export default`/`import` 사용.
- Supabase 접근 함수는 **client를 인자로 받는다**(`fn(client, ...)`) — 테스트에서 가짜 client 주입 가능.
- 비밀키: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`는 `.env`에만. `.env`와 `node_modules`는 커밋 금지.
- 통과 기준(passScore)은 콘텐츠 JSON의 값(동명사=0.7)을 쓴다. 하드코딩 금지.
- UI 언어는 한국어, 대상은 중등 이상 → 깔끔·집중형(과한 장식 없이 큰 버튼·명확한 피드백).
- 문제 유형은 `mcq` / `fill` / `order` 세 가지. `order` 토큰은 MVP에서 중복 없는 단어로 구성.
- 커밋은 각 Task 끝에서. 커밋 메시지 끝에 다음 줄 포함:
  `Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>`

---

## 파일 구조 (완성 시)

```
easy-grammar/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .gitignore
├── .env.example                (커밋됨: 키 이름만)
├── .env                        (커밋 안 됨: 실제 키)
├── supabase/
│   └── schema.sql              테이블 + RLS 정의
└── src/
    ├── main.jsx                진입점
    ├── App.jsx                 화면 상태 머신 + 라우팅(/teacher)
    ├── index.css               Tailwind 지시문
    ├── test/setup.js           테스트 설정(jest-dom)
    ├── data/
    │   └── gerund.json          동명사 콘텐츠
    ├── lib/
    │   ├── content.js           콘텐츠 로드/검증
    │   ├── grading.js           채점(순수)  ← TDD
    │   ├── gating.js            주제 잠금 계산(순수) ← TDD
    │   ├── supabase.js          supabase 클라이언트(싱글턴)
    │   ├── students.js          학생 조회/생성
    │   └── progress.js          진도 조회/저장/반별 조회
    ├── components/
    │   ├── MCQ.jsx
    │   ├── FillBlank.jsx
    │   ├── OrderTokens.jsx
    │   └── QuestionCard.jsx      type 분기
    └── screens/
        ├── IdentifyScreen.jsx    반 코드+이름
        ├── HomeScreen.jsx        주제 카드
        ├── LessonScreen.jsx      설명
        ├── QuizScreen.jsx        문제 풀이 + 채점
        ├── ResultScreen.jsx      결과
        └── TeacherDashboard.jsx  반 진도 표
```

---

### Task 1: 프로젝트 스캐폴드 (Vite + React + Tailwind + Vitest)

**Files:**
- Create: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `.gitignore`, `index.html`
- Create: `src/main.jsx`, `src/App.jsx`, `src/index.css`, `src/test/setup.js`
- Test: `src/smoke.test.js`

**Interfaces:**
- Produces: 실행 가능한 개발 서버 + 동작하는 테스트 러너. `App` 컴포넌트(임시, Task 11에서 교체).

- [ ] **Step 1: 설정 파일들 생성**

`package.json`:
```json
{
  "name": "easy-grammar",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.45.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/user-event": "^14.5.0",
    "@vitejs/plugin-react": "^4.3.0",
    "autoprefixer": "^10.4.0",
    "jsdom": "^24.0.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "vite": "^5.3.0",
    "vitest": "^2.0.0"
  }
}
```

`vite.config.js`:
```js
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
  },
});
```

`tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: [],
};
```

`postcss.config.js`:
```js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
```

`.gitignore`:
```
node_modules
dist
.env
.DS_Store
```

`index.html`:
```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>세상에서 가장 쉬운 영문법</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 2: 소스 진입 파일 생성**

`src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

`src/main.jsx`:
```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

`src/App.jsx` (임시 — Task 11에서 교체):
```jsx
export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center text-2xl font-bold">
      세상에서 가장 쉬운 영문법
    </div>
  );
}
```

`src/test/setup.js`:
```js
import '@testing-library/jest-dom';
```

- [ ] **Step 3: 의존성 설치**

Run: `cd /mnt/c/Users/user/OneDrive/claude/easy-grammar && npm install`
Expected: `node_modules` 생성, 에러 없이 완료.

- [ ] **Step 4: 스모크 테스트 작성**

`src/smoke.test.js`:
```js
import { describe, it, expect } from 'vitest';

describe('smoke', () => {
  it('테스트 러너가 동작한다', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 5: 테스트 실행 (통과 확인)**

Run: `npm test`
Expected: PASS — 1 passed.

- [ ] **Step 6: 개발 서버 확인**

Run: `npm run dev` → 브라우저에서 `http://localhost:5173` 접속
Expected: 화면에 "세상에서 가장 쉬운 영문법" 텍스트가 보임. 확인 후 Ctrl+C.

- [ ] **Step 7: 커밋**

```bash
git add -A
git commit -m "chore: Vite+React+Tailwind+Vitest 스캐폴드"
```

---

### Task 2: 콘텐츠 데이터 + 로더 (`gerund.json`, `content.js`)

**Files:**
- Create: `src/data/gerund.json`
- Create: `src/lib/content.js`
- Test: `src/lib/content.test.js`

**Interfaces:**
- Produces:
  - `getTopics(): {id: string, title: string}[]`
  - `getTopic(id: string): Topic | null`
  - `validateTopic(topic): true`  (형식 오류 시 throw)
  - Topic 형태: `{ id, title, lesson: Block[], questions: Question[], passScore: number }`
  - Question 형태: `{ id, type: 'mcq'|'fill'|'order', prompt, ... }`

- [ ] **Step 1: 실패하는 테스트 작성**

`src/lib/content.test.js`:
```js
import { describe, it, expect } from 'vitest';
import { getTopics, getTopic, validateTopic } from './content';

describe('content', () => {
  it('주제 목록에 동명사가 있다', () => {
    const topics = getTopics();
    expect(topics.map((t) => t.id)).toContain('gerund');
  });

  it('gerund 주제를 전체 형태로 가져온다', () => {
    const t = getTopic('gerund');
    expect(t.title).toContain('동명사');
    expect(Array.isArray(t.lesson)).toBe(true);
    expect(t.questions.length).toBeGreaterThan(0);
    expect(typeof t.passScore).toBe('number');
  });

  it('없는 주제는 null', () => {
    expect(getTopic('nope')).toBeNull();
  });

  it('gerund 콘텐츠가 검증을 통과한다', () => {
    expect(validateTopic(getTopic('gerund'))).toBe(true);
  });

  it('잘못된 문제 type이면 검증 실패', () => {
    expect(() => validateTopic({ id: 'x', title: 'x', lesson: [], passScore: 0.7,
      questions: [{ id: 'q', type: 'bad' }] })).toThrow();
  });
});
```

- [ ] **Step 2: 테스트 실행 (실패 확인)**

Run: `npx vitest run src/lib/content.test.js`
Expected: FAIL — `content` 모듈 없음 / `gerund.json` 없음.

- [ ] **Step 3: 콘텐츠 JSON 생성**

`src/data/gerund.json`:
```json
{
  "id": "gerund",
  "title": "동명사 (Gerund)",
  "lesson": [
    { "type": "text", "text": "동명사는 동사에 -ing를 붙여 '명사'처럼 쓰는 것이에요. 문장에서 주어·목적어·보어 자리에 올 수 있어요." },
    { "type": "example", "en": "I enjoy reading books.", "ko": "나는 책 읽기를 즐긴다." },
    { "type": "example", "en": "Reading is fun.", "ko": "읽는 것은 재미있다." },
    { "type": "tip", "text": "enjoy, finish, mind, keep 뒤에는 to부정사가 아니라 동명사(-ing)가 와요!" },
    { "type": "video", "url": "" }
  ],
  "questions": [
    { "id": "q1", "type": "mcq", "prompt": "빈칸에 알맞은 것은? I enjoy ___ soccer.",
      "choices": ["play", "playing", "to play", "played"], "answer": "playing",
      "explain": "enjoy 뒤에는 동명사(-ing)가 와요." },
    { "id": "q2", "type": "fill", "prompt": "괄호를 알맞은 형태로 바꾸세요: She finished (do) her homework.",
      "answer": ["doing"], "explain": "finish 뒤에는 동명사가 와요." },
    { "id": "q3", "type": "order", "prompt": "단어를 배열해 문장을 완성하세요.",
      "tokens": ["Reading", "is", "fun"], "answer": ["Reading", "is", "fun"],
      "explain": "동명사 Reading이 문장의 주어로 쓰였어요." }
  ],
  "passScore": 0.7
}
```

- [ ] **Step 4: 로더 구현**

`src/lib/content.js`:
```js
import gerund from '../data/gerund.json';

const TOPICS = [gerund];
const VALID_TYPES = ['mcq', 'fill', 'order'];

export function getTopics() {
  return TOPICS.map((t) => ({ id: t.id, title: t.title }));
}

export function getTopic(id) {
  return TOPICS.find((t) => t.id === id) ?? null;
}

export function validateTopic(t) {
  if (!t || typeof t.id !== 'string') throw new Error('topic.id 필요');
  if (typeof t.title !== 'string') throw new Error('topic.title 필요');
  if (!Array.isArray(t.lesson)) throw new Error('lesson 배열 필요');
  if (!Array.isArray(t.questions) || t.questions.length === 0) throw new Error('questions 필요');
  if (typeof t.passScore !== 'number') throw new Error('passScore 숫자 필요');
  for (const q of t.questions) {
    if (!VALID_TYPES.includes(q.type)) throw new Error(`알 수 없는 문제 type: ${q.type}`);
  }
  return true;
}
```

- [ ] **Step 5: 테스트 실행 (통과 확인)**

Run: `npx vitest run src/lib/content.test.js`
Expected: PASS — 5 passed.

- [ ] **Step 6: 커밋**

```bash
git add src/data/gerund.json src/lib/content.js src/lib/content.test.js
git commit -m "feat: 동명사 콘텐츠 + 콘텐츠 로더/검증"
```

---

### Task 3: 채점 로직 (`grading.js`) — 핵심 TDD

**Files:**
- Create: `src/lib/grading.js`
- Test: `src/lib/grading.test.js`

**Interfaces:**
- Produces:
  - `normalize(str): string` (trim + 소문자)
  - `gradeQuestion(question, answer): boolean`
  - `scoreQuiz(questions, answersById): number` (0~1)
  - `isPass(score, passScore): boolean`
  - `answersById` 형태: `{ [questionId]: answer }` — mcq=문자열, fill=문자열, order=문자열 배열

- [ ] **Step 1: 실패하는 테스트 작성**

`src/lib/grading.test.js`:
```js
import { describe, it, expect } from 'vitest';
import { normalize, gradeQuestion, scoreQuiz, isPass } from './grading';

const mcq = { id: 'q1', type: 'mcq', answer: 'playing' };
const fill = { id: 'q2', type: 'fill', answer: ['doing'] };
const order = { id: 'q3', type: 'order', answer: ['Reading', 'is', 'fun'] };

describe('normalize', () => {
  it('공백 제거 + 소문자', () => {
    expect(normalize('  Doing ')).toBe('doing');
  });
});

describe('gradeQuestion', () => {
  it('mcq 정답', () => expect(gradeQuestion(mcq, 'playing')).toBe(true));
  it('mcq 오답', () => expect(gradeQuestion(mcq, 'play')).toBe(false));
  it('fill 대소문자/공백 무시', () => expect(gradeQuestion(fill, '  DOING ')).toBe(true));
  it('fill 오답', () => expect(gradeQuestion(fill, 'did')).toBe(false));
  it('order 정답', () => expect(gradeQuestion(order, ['Reading', 'is', 'fun'])).toBe(true));
  it('order 순서 틀리면 오답', () => expect(gradeQuestion(order, ['is', 'Reading', 'fun'])).toBe(false));
  it('order 길이 다르면 오답', () => expect(gradeQuestion(order, ['Reading', 'is'])).toBe(false));
  it('답 없으면 오답', () => expect(gradeQuestion(mcq, undefined)).toBe(false));
});

describe('scoreQuiz', () => {
  it('3문제 중 2개 정답이면 2/3', () => {
    const score = scoreQuiz([mcq, fill, order], { q1: 'playing', q2: 'doing', q3: ['is', 'Reading', 'fun'] });
    expect(score).toBeCloseTo(2 / 3);
  });
  it('빈 문제 배열은 0', () => expect(scoreQuiz([], {})).toBe(0));
});

describe('isPass', () => {
  it('기준 이상이면 통과', () => expect(isPass(0.7, 0.7)).toBe(true));
  it('기준 미만이면 실패', () => expect(isPass(0.66, 0.7)).toBe(false));
});
```

- [ ] **Step 2: 테스트 실행 (실패 확인)**

Run: `npx vitest run src/lib/grading.test.js`
Expected: FAIL — `grading` 모듈 없음.

- [ ] **Step 3: 구현**

`src/lib/grading.js`:
```js
export function normalize(str) {
  return String(str ?? '').trim().toLowerCase();
}

function gradeMCQ(question, answer) {
  return answer === question.answer;
}

function gradeFill(question, answer) {
  if (answer === undefined || answer === null) return false;
  return question.answer.some((a) => normalize(a) === normalize(answer));
}

function gradeOrder(question, answer) {
  if (!Array.isArray(answer) || answer.length !== question.answer.length) return false;
  return question.answer.every((tok, i) => tok === answer[i]);
}

export function gradeQuestion(question, answer) {
  switch (question.type) {
    case 'mcq': return gradeMCQ(question, answer);
    case 'fill': return gradeFill(question, answer);
    case 'order': return gradeOrder(question, answer);
    default: return false;
  }
}

export function scoreQuiz(questions, answersById) {
  if (!questions.length) return 0;
  const correct = questions.filter((q) => gradeQuestion(q, answersById[q.id])).length;
  return correct / questions.length;
}

export function isPass(score, passScore) {
  return score >= passScore;
}
```

- [ ] **Step 4: 테스트 실행 (통과 확인)**

Run: `npx vitest run src/lib/grading.test.js`
Expected: PASS — 13 passed.

- [ ] **Step 5: 커밋**

```bash
git add src/lib/grading.js src/lib/grading.test.js
git commit -m "feat: 채점 로직(mcq/fill/order + 점수/통과)"
```

---

### Task 4: 주제 잠금 로직 (`gating.js`) — TDD

**Files:**
- Create: `src/lib/gating.js`
- Test: `src/lib/gating.test.js`

**Interfaces:**
- Produces:
  - `computeTopics(topics, progressMap): {id, title, status}[]`
  - `status`: `'completed' | 'unlocked' | 'locked'`
  - `progressMap` 형태: `{ [topicId]: { completed: boolean } }`
  - 규칙: index 0은 항상 잠금 아님. index i는 이전 주제 완료 시 unlocked. 자기 완료 시 completed.

- [ ] **Step 1: 실패하는 테스트 작성**

`src/lib/gating.test.js`:
```js
import { describe, it, expect } from 'vitest';
import { computeTopics } from './gating';

const topics = [
  { id: 'a', title: 'A' },
  { id: 'b', title: 'B' },
];

describe('computeTopics', () => {
  it('첫 주제는 진도 없으면 unlocked', () => {
    const r = computeTopics(topics, {});
    expect(r[0].status).toBe('unlocked');
    expect(r[1].status).toBe('locked');
  });

  it('첫 주제 완료 시 자신은 completed, 다음은 unlocked', () => {
    const r = computeTopics(topics, { a: { completed: true } });
    expect(r[0].status).toBe('completed');
    expect(r[1].status).toBe('unlocked');
  });

  it('title을 유지한다', () => {
    expect(computeTopics(topics, {})[1].title).toBe('B');
  });
});
```

- [ ] **Step 2: 테스트 실행 (실패 확인)**

Run: `npx vitest run src/lib/gating.test.js`
Expected: FAIL — `gating` 모듈 없음.

- [ ] **Step 3: 구현**

`src/lib/gating.js`:
```js
export function computeTopics(topics, progressMap) {
  return topics.map((topic, i) => {
    const completed = Boolean(progressMap[topic.id]?.completed);
    const prevCompleted = i === 0 || Boolean(progressMap[topics[i - 1].id]?.completed);
    let status = 'locked';
    if (completed) status = 'completed';
    else if (prevCompleted) status = 'unlocked';
    return { id: topic.id, title: topic.title, status };
  });
}
```

- [ ] **Step 4: 테스트 실행 (통과 확인)**

Run: `npx vitest run src/lib/gating.test.js`
Expected: PASS — 3 passed.

- [ ] **Step 5: 커밋**

```bash
git add src/lib/gating.js src/lib/gating.test.js
git commit -m "feat: 주제 잠금(gating) 로직"
```

---

### Task 5: Supabase 스키마 + 클라이언트 (수동 검증)

**Files:**
- Create: `supabase/schema.sql`
- Create: `src/lib/supabase.js`
- Create: `.env.example`
- Create: `.env` (커밋 안 함)

**Interfaces:**
- Produces: `supabase` (createClient 결과, 싱글턴 export)

- [ ] **Step 1: 스키마 SQL 작성**

`supabase/schema.sql`:
```sql
create extension if not exists "pgcrypto";

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  class_code text not null,
  name text not null,
  created_at timestamptz not null default now(),
  unique (class_code, name)
);

create table if not exists progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  topic_id text not null,
  completed boolean not null default false,
  best_score numeric not null default 0,
  last_attempt timestamptz not null default now(),
  unique (student_id, topic_id)
);

alter table students enable row level security;
alter table progress enable row level security;

-- 교실용: 익명 접속에 읽기/삽입/수정만 허용, 삭제 금지
create policy "students_select" on students for select using (true);
create policy "students_insert" on students for insert with check (true);
create policy "progress_select" on progress for select using (true);
create policy "progress_insert" on progress for insert with check (true);
create policy "progress_update" on progress for update using (true) with check (true);
```

- [ ] **Step 2: 환경변수 예시 작성**

`.env.example`:
```
VITE_SUPABASE_URL=여기에_프로젝트_URL
VITE_SUPABASE_ANON_KEY=여기에_anon_key
```

- [ ] **Step 3: Supabase 프로젝트 생성 + 스키마 적용 (수동)**

1. https://supabase.com 에서 무료 프로젝트 1개 생성.
2. 좌측 **SQL Editor** → `supabase/schema.sql` 내용 붙여넣고 **Run** → 에러 없이 성공.
3. **Table editor**에서 `students`, `progress` 테이블 확인.
4. **Project Settings → API**에서 `Project URL`과 `anon public` 키 복사.
5. 프로젝트 루트에 `.env` 생성 후 값 채우기:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

- [ ] **Step 4: 클라이언트 구현**

`src/lib/supabase.js`:
```js
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.warn('Supabase 환경변수(.env)가 비어 있습니다. VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 확인하세요.');
}

export const supabase = createClient(url, key);
```

- [ ] **Step 5: 연결 확인 (수동)**

Run: `npm run dev` → 브라우저 콘솔에 Supabase 경고가 **없으면** 환경변수 로드 성공. (경고가 있으면 `.env` 수정 후 dev 서버 재시작.)

- [ ] **Step 6: 커밋** (`.env`는 `.gitignore`로 제외됨 — `git status`로 `.env`가 안 올라가는지 확인)

```bash
git add supabase/schema.sql src/lib/supabase.js .env.example
git commit -m "feat: Supabase 스키마 + 클라이언트 + 환경변수 예시"
```

---

### Task 6: 데이터 접근 (`students.js`, `progress.js`)

**Files:**
- Create: `src/lib/students.js`
- Create: `src/lib/progress.js`

**Interfaces:**
- Consumes: `supabase` client (인자로 주입).
- Produces:
  - `findOrCreateStudent(client, classCode, name): Promise<{id, class_code, name}>`
  - `getProgressForStudent(client, studentId): Promise<{[topicId]: {completed, best_score}}>`
  - `saveProgress(client, studentId, topicId, score, passScore, prev): Promise<{completed, best_score}>`
  - `getClassProgress(client, classCode): Promise<{name, topic_id, completed, best_score}[]>`

- [ ] **Step 1: 학생 접근 구현**

`src/lib/students.js`:
```js
export async function findOrCreateStudent(client, classCode, name) {
  const cleanCode = String(classCode).trim();
  const cleanName = String(name).trim();
  if (!cleanCode || !cleanName) throw new Error('반 코드와 이름을 모두 입력하세요.');

  // 같은 (class_code, name)이면 중복 삽입 무시
  const { error: upsertError } = await client
    .from('students')
    .upsert({ class_code: cleanCode, name: cleanName }, { onConflict: 'class_code,name', ignoreDuplicates: true });
  if (upsertError) throw upsertError;

  const { data, error } = await client
    .from('students')
    .select('id, class_code, name')
    .eq('class_code', cleanCode)
    .eq('name', cleanName)
    .single();
  if (error) throw error;
  return data;
}
```

- [ ] **Step 2: 진도 접근 구현**

`src/lib/progress.js`:
```js
export async function getProgressForStudent(client, studentId) {
  const { data, error } = await client
    .from('progress')
    .select('topic_id, completed, best_score')
    .eq('student_id', studentId);
  if (error) throw error;
  const map = {};
  for (const row of data ?? []) {
    map[row.topic_id] = { completed: row.completed, best_score: Number(row.best_score) };
  }
  return map;
}

export async function saveProgress(client, studentId, topicId, score, passScore, prev = {}) {
  const bestScore = Math.max(prev.best_score ?? 0, score);
  const completed = Boolean(prev.completed) || score >= passScore;
  const { error } = await client.from('progress').upsert(
    {
      student_id: studentId,
      topic_id: topicId,
      completed,
      best_score: bestScore,
      last_attempt: new Date().toISOString(),
    },
    { onConflict: 'student_id,topic_id' }
  );
  if (error) throw error;
  return { completed, best_score: bestScore };
}

export async function getClassProgress(client, classCode) {
  const { data, error } = await client
    .from('progress')
    .select('topic_id, completed, best_score, students!inner(name, class_code)')
    .eq('students.class_code', String(classCode).trim());
  if (error) throw error;
  return (data ?? []).map((row) => ({
    name: row.students.name,
    topic_id: row.topic_id,
    completed: row.completed,
    best_score: Number(row.best_score),
  }));
}
```

- [ ] **Step 3: 통합 검증 (수동, 브라우저 콘솔)**

Run: `npm run dev` → 브라우저 콘솔에서:
```js
const { supabase } = await import('/src/lib/supabase.js');
const { findOrCreateStudent } = await import('/src/lib/students.js');
const s = await findOrCreateStudent(supabase, 'TEST1', '홍길동');
console.log(s); // {id, class_code:'TEST1', name:'홍길동'}
```
Expected: 학생 객체 출력. Supabase Table editor의 `students`에 행 1개 생김. 같은 코드 재실행 시 중복 행이 안 생기고 같은 id 반환.

- [ ] **Step 4: 커밋**

```bash
git add src/lib/students.js src/lib/progress.js
git commit -m "feat: 학생/진도 데이터 접근 함수"
```

---

### Task 7: 문제 컴포넌트 (`MCQ`, `FillBlank`, `OrderTokens`, `QuestionCard`)

**Files:**
- Create: `src/components/MCQ.jsx`, `src/components/FillBlank.jsx`, `src/components/OrderTokens.jsx`, `src/components/QuestionCard.jsx`
- Test: `src/components/QuestionCard.test.jsx`

**Interfaces:**
- 각 컴포넌트 props: `{ question, value, onChange }` — 값 상태는 부모(QuizScreen)가 소유(controlled).
  - MCQ: `value`=선택 문자열, `onChange(choice)`
  - FillBlank: `value`=입력 문자열, `onChange(text)`
  - OrderTokens: `value`=선택 토큰 배열, `onChange(nextArray)`
- Produces: `QuestionCard` — `question.type`으로 위 3개에 위임.

- [ ] **Step 1: 컴포넌트 3종 구현**

`src/components/MCQ.jsx`:
```jsx
export default function MCQ({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium">{question.prompt}</p>
      <div className="grid gap-2">
        {question.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => onChange(choice)}
            className={`rounded-lg border px-4 py-3 text-left transition ${
              value === choice ? 'border-blue-500 bg-blue-50 font-semibold' : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}
```

`src/components/FillBlank.jsx`:
```jsx
export default function FillBlank({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium">{question.prompt}</p>
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="정답 입력"
        className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
}
```

`src/components/OrderTokens.jsx`:
```jsx
export default function OrderTokens({ question, value, onChange }) {
  const chosen = value ?? [];
  const pool = question.tokens.filter((t) => !chosen.includes(t));
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium">{question.prompt}</p>
      <div className="flex min-h-[3rem] flex-wrap gap-2 rounded-lg border border-dashed border-gray-300 p-2">
        {chosen.map((t) => (
          <span key={t} className="rounded bg-blue-100 px-3 py-1">{t}</span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {pool.map((t) => (
          <button key={t} type="button" onClick={() => onChange([...chosen, t])}
            className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-50">
            {t}
          </button>
        ))}
      </div>
      {chosen.length > 0 && (
        <button type="button" onClick={() => onChange([])} className="text-sm text-gray-500 underline">
          다시 배열
        </button>
      )}
    </div>
  );
}
```

`src/components/QuestionCard.jsx`:
```jsx
import MCQ from './MCQ';
import FillBlank from './FillBlank';
import OrderTokens from './OrderTokens';

export default function QuestionCard({ question, value, onChange }) {
  switch (question.type) {
    case 'mcq': return <MCQ question={question} value={value} onChange={onChange} />;
    case 'fill': return <FillBlank question={question} value={value} onChange={onChange} />;
    case 'order': return <OrderTokens question={question} value={value} onChange={onChange} />;
    default: return <p className="text-red-500">알 수 없는 문제 유형: {question.type}</p>;
  }
}
```

- [ ] **Step 2: QuestionCard 분기 테스트 작성**

`src/components/QuestionCard.test.jsx`:
```jsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuestionCard from './QuestionCard';

describe('QuestionCard', () => {
  it('mcq 보기를 렌더하고 클릭 시 onChange 호출', async () => {
    const onChange = vi.fn();
    const q = { id: 'q1', type: 'mcq', prompt: '고르세요', choices: ['a', 'b'], answer: 'a' };
    render(<QuestionCard question={q} value={undefined} onChange={onChange} />);
    await userEvent.click(screen.getByText('b'));
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('fill 입력 시 onChange 호출', async () => {
    const onChange = vi.fn();
    const q = { id: 'q2', type: 'fill', prompt: '쓰세요', answer: ['doing'] };
    render(<QuestionCard question={q} value="" onChange={onChange} />);
    await userEvent.type(screen.getByPlaceholderText('정답 입력'), 'd');
    expect(onChange).toHaveBeenCalledWith('d');
  });
});
```

- [ ] **Step 3: 테스트 실행 (통과 확인)**

Run: `npx vitest run src/components/QuestionCard.test.jsx`
Expected: PASS — 2 passed.

- [ ] **Step 4: 커밋**

```bash
git add src/components/
git commit -m "feat: 문제 유형 컴포넌트(mcq/fill/order) + QuestionCard 분기"
```

---

### Task 8: 학생 화면 — Identify / Home / Lesson

**Files:**
- Create: `src/screens/IdentifyScreen.jsx`, `src/screens/HomeScreen.jsx`, `src/screens/LessonScreen.jsx`

**Interfaces:**
- `IdentifyScreen({ onIdentified })` — 반 코드+이름 입력 → `findOrCreateStudent(supabase, ...)` → `onIdentified(student)`
- `HomeScreen({ topics, onSelectTopic })` — `topics`=`computeTopics` 결과(`{id,title,status}[]`), 카드 클릭 시 `onSelectTopic(topicId)` (단, `locked`는 클릭 불가)
- `LessonScreen({ topic, onStartQuiz, onBack })` — `topic`=`getTopic()` 전체, lesson 블록 렌더

- [ ] **Step 1: IdentifyScreen 구현**

`src/screens/IdentifyScreen.jsx`:
```jsx
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { findOrCreateStudent } from '../lib/students';

export default function IdentifyScreen({ onIdentified }) {
  const [classCode, setClassCode] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleStart() {
    setError('');
    setLoading(true);
    try {
      const student = await findOrCreateStudent(supabase, classCode, name);
      onIdentified(student);
    } catch (e) {
      setError('접속에 실패했어요. 잠시 후 다시 시도하세요.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">세상에서 가장 쉬운 영문법</h1>
      <p className="text-gray-600">반 코드와 이름을 입력하고 시작하세요.</p>
      <input className="rounded-lg border border-gray-300 px-4 py-3" placeholder="반 코드 (예: CLASS1)"
        value={classCode} onChange={(e) => setClassCode(e.target.value)} />
      <input className="rounded-lg border border-gray-300 px-4 py-3" placeholder="이름"
        value={name} onChange={(e) => setName(e.target.value)} />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button type="button" disabled={loading || !classCode.trim() || !name.trim()} onClick={handleStart}
        className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:bg-gray-300">
        {loading ? '접속 중…' : '시작하기'}
      </button>
    </div>
  );
}
```

- [ ] **Step 2: HomeScreen 구현**

`src/screens/HomeScreen.jsx`:
```jsx
const BADGE = {
  completed: { text: '완료 ✓', cls: 'bg-green-100 text-green-700' },
  unlocked: { text: '학습 가능', cls: 'bg-blue-100 text-blue-700' },
  locked: { text: '준비 중 🔒', cls: 'bg-gray-100 text-gray-400' },
};

export default function HomeScreen({ topics, onSelectTopic }) {
  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-xl font-bold">주제를 골라 학습을 시작하세요</h1>
      <div className="grid gap-3">
        {topics.map((t) => {
          const badge = BADGE[t.status];
          const disabled = t.status === 'locked';
          return (
            <button key={t.id} type="button" disabled={disabled} onClick={() => onSelectTopic(t.id)}
              className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                disabled ? 'border-gray-200 opacity-60' : 'border-gray-300 hover:bg-gray-50'
              }`}>
              <span className="font-semibold">{t.title}</span>
              <span className={`rounded-full px-3 py-1 text-xs ${badge.cls}`}>{badge.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: LessonScreen 구현**

`src/screens/LessonScreen.jsx`:
```jsx
function Block({ block }) {
  switch (block.type) {
    case 'text': return <p className="leading-relaxed">{block.text}</p>;
    case 'example':
      return (
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="font-medium">{block.en}</p>
          <p className="text-sm text-gray-500">{block.ko}</p>
        </div>
      );
    case 'tip': return <p className="rounded-lg bg-yellow-50 p-3 text-sm">💡 {block.text}</p>;
    case 'video':
      return block.url ? (
        <a href={block.url} target="_blank" rel="noreferrer" className="text-blue-600 underline">▶ 영상 보기</a>
      ) : null;
    default: return null;
  }
}

export default function LessonScreen({ topic, onStartQuiz, onBack }) {
  return (
    <div className="mx-auto max-w-md space-y-4 p-6">
      <button type="button" onClick={onBack} className="text-sm text-gray-500">← 주제 목록</button>
      <h1 className="text-2xl font-bold">{topic.title}</h1>
      <div className="space-y-3">
        {topic.lesson.map((block, i) => <Block key={i} block={block} />)}
      </div>
      <button type="button" onClick={onStartQuiz}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white">
        문제 풀기
      </button>
    </div>
  );
}
```

- [ ] **Step 4: 커밋** (화면은 Task 11에서 App에 연결해 한꺼번에 수동 검증)

```bash
git add src/screens/IdentifyScreen.jsx src/screens/HomeScreen.jsx src/screens/LessonScreen.jsx
git commit -m "feat: 학생 화면(접속/홈/레슨)"
```

---

### Task 9: 학생 화면 — Quiz / Result

**Files:**
- Create: `src/screens/QuizScreen.jsx`, `src/screens/ResultScreen.jsx`

**Interfaces:**
- `QuizScreen({ topic, onSubmit, onBack })` — 답 상태를 내부 관리, 모두 답해야 제출 활성, 제출 시 `onSubmit(score)` (score=`scoreQuiz` 결과)
- `ResultScreen({ score, passScore, onRetry, onHome })` — 통과/미달 분기

- [ ] **Step 1: QuizScreen 구현**

`src/screens/QuizScreen.jsx`:
```jsx
import { useState } from 'react';
import QuestionCard from '../components/QuestionCard';
import { scoreQuiz } from '../lib/grading';

function isAnswered(question, answer) {
  if (question.type === 'order') return Array.isArray(answer) && answer.length === question.tokens.length;
  return answer !== undefined && answer !== '';
}

export default function QuizScreen({ topic, onSubmit, onBack }) {
  const [answers, setAnswers] = useState({});
  const allAnswered = topic.questions.every((q) => isAnswered(q, answers[q.id]));
  const answeredCount = topic.questions.filter((q) => isAnswered(q, answers[q.id])).length;

  function setAnswer(id, val) {
    setAnswers((prev) => ({ ...prev, [id]: val }));
  }

  return (
    <div className="mx-auto max-w-md space-y-6 p-6">
      <button type="button" onClick={onBack} className="text-sm text-gray-500">← 레슨으로</button>
      <div className="h-2 w-full rounded bg-gray-200">
        <div className="h-2 rounded bg-blue-500 transition-all"
          style={{ width: `${(answeredCount / topic.questions.length) * 100}%` }} />
      </div>
      {topic.questions.map((q) => (
        <div key={q.id} className="rounded-xl border border-gray-200 p-4">
          <QuestionCard question={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />
        </div>
      ))}
      <button type="button" disabled={!allAnswered} onClick={() => onSubmit(scoreQuiz(topic.questions, answers))}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:bg-gray-300">
        {allAnswered ? '제출하기' : '모든 문제에 답하세요'}
      </button>
    </div>
  );
}
```

- [ ] **Step 2: ResultScreen 구현**

`src/screens/ResultScreen.jsx`:
```jsx
import { isPass } from '../lib/grading';

export default function ResultScreen({ score, passScore, onRetry, onHome }) {
  const passed = isPass(score, passScore);
  const percent = Math.round(score * 100);
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="text-5xl">{passed ? '🎉' : '💪'}</div>
      <h1 className="text-2xl font-bold">{passed ? '통과했어요!' : '조금만 더!'}</h1>
      <p className="text-gray-600">점수: {percent}점 (통과 기준 {Math.round(passScore * 100)}점)</p>
      {passed ? (
        <button type="button" onClick={onHome} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white">
          주제 목록으로
        </button>
      ) : (
        <button type="button" onClick={onRetry} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white">
          다시 풀기
        </button>
      )}
    </div>
  );
}
```

- [ ] **Step 3: 제출 게이팅 테스트 작성**

`src/screens/QuizScreen.test.jsx`:
```jsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuizScreen from './QuizScreen';

const topic = {
  questions: [
    { id: 'q1', type: 'mcq', prompt: 'Q1', choices: ['a', 'b'], answer: 'a' },
  ],
};

describe('QuizScreen', () => {
  it('답 전에는 제출 비활성, 답하면 활성', async () => {
    const onSubmit = vi.fn();
    render(<QuizScreen topic={topic} onSubmit={onSubmit} onBack={() => {}} />);
    const submit = screen.getByRole('button', { name: /모든 문제에 답하세요/ });
    expect(submit).toBeDisabled();
    await userEvent.click(screen.getByText('a'));
    const enabled = screen.getByRole('button', { name: /제출하기/ });
    expect(enabled).toBeEnabled();
    await userEvent.click(enabled);
    expect(onSubmit).toHaveBeenCalledWith(1);
  });
});
```

- [ ] **Step 4: 테스트 실행 (통과 확인)**

Run: `npx vitest run src/screens/QuizScreen.test.jsx`
Expected: PASS — 1 passed.

- [ ] **Step 5: 커밋**

```bash
git add src/screens/QuizScreen.jsx src/screens/ResultScreen.jsx src/screens/QuizScreen.test.jsx
git commit -m "feat: 퀴즈/결과 화면 + 제출 게이팅"
```

---

### Task 10: 선생님 대시보드 (`TeacherDashboard.jsx`)

**Files:**
- Create: `src/screens/TeacherDashboard.jsx`

**Interfaces:**
- `TeacherDashboard()` — 반 코드 입력 → `getClassProgress(supabase, code)` → 학생×주제 표. `getTopics()`로 열(주제) 구성.

- [ ] **Step 1: 구현**

`src/screens/TeacherDashboard.jsx`:
```jsx
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { getClassProgress } from '../lib/progress';
import { getTopics } from '../lib/content';

export default function TeacherDashboard() {
  const [code, setCode] = useState('');
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const topics = getTopics();

  async function load() {
    setLoading(true);
    try {
      setRows(await getClassProgress(supabase, code));
    } finally {
      setLoading(false);
    }
  }

  // 학생 이름별로 { [topicId]: {completed, best_score} } 로 묶기
  const byStudent = {};
  for (const r of rows ?? []) {
    byStudent[r.name] = byStudent[r.name] || {};
    byStudent[r.name][r.topic_id] = r;
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">선생님 — 반 진도 확인</h1>
      <div className="mb-4 flex gap-2">
        <input className="flex-1 rounded-lg border border-gray-300 px-4 py-2" placeholder="반 코드"
          value={code} onChange={(e) => setCode(e.target.value)} />
        <button type="button" disabled={loading || !code.trim()} onClick={load}
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:bg-gray-300">
          {loading ? '불러오는 중…' : '조회'}
        </button>
      </div>

      {rows && Object.keys(byStudent).length === 0 && <p className="text-gray-500">진도 기록이 없어요.</p>}

      {rows && Object.keys(byStudent).length > 0 && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-2 text-left">학생</th>
              {topics.map((t) => <th key={t.id} className="p-2 text-left">{t.title}</th>)}
            </tr>
          </thead>
          <tbody>
            {Object.entries(byStudent).map(([name, prog]) => (
              <tr key={name} className="border-b">
                <td className="p-2 font-medium">{name}</td>
                {topics.map((t) => {
                  const cell = prog[t.id];
                  return (
                    <td key={t.id} className="p-2">
                      {cell ? (cell.completed ? `✓ ${Math.round(cell.best_score * 100)}점` : `${Math.round(cell.best_score * 100)}점`) : '-'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 커밋** (수동 검증은 Task 11 전체 흐름에서)

```bash
git add src/screens/TeacherDashboard.jsx
git commit -m "feat: 선생님 반 진도 대시보드"
```

---

### Task 11: App 연결 + 라우팅 (전체 흐름 완성)

**Files:**
- Modify: `src/App.jsx` (Task 1의 임시 내용 전체 교체)

**Interfaces:**
- Consumes: 모든 screens, `supabase`, `getTopics`/`getTopic`, `computeTopics`, `getProgressForStudent`/`saveProgress`.
- 화면 상태(view): `'identify' | 'home' | 'lesson' | 'quiz' | 'result'`. 경로가 `/teacher`면 `TeacherDashboard`.

- [ ] **Step 1: App 전체 교체**

`src/App.jsx`:
```jsx
import { useState } from 'react';
import { supabase } from './lib/supabase';
import { getTopics, getTopic } from './lib/content';
import { computeTopics } from './lib/gating';
import { getProgressForStudent, saveProgress } from './lib/progress';
import IdentifyScreen from './screens/IdentifyScreen';
import HomeScreen from './screens/HomeScreen';
import LessonScreen from './screens/LessonScreen';
import QuizScreen from './screens/QuizScreen';
import ResultScreen from './screens/ResultScreen';
import TeacherDashboard from './screens/TeacherDashboard';

export default function App() {
  // 훅은 항상 최상단에서 무조건 호출 (조건부 반환은 훅 이후에)
  const isTeacher = window.location.pathname.startsWith('/teacher');
  const [student, setStudent] = useState(null);
  const [progressMap, setProgressMap] = useState({});
  const [view, setView] = useState('identify');
  const [currentTopicId, setCurrentTopicId] = useState(null);
  const [lastScore, setLastScore] = useState(0);

  async function handleIdentified(s) {
    setStudent(s);
    try {
      setProgressMap(await getProgressForStudent(supabase, s.id));
    } catch {
      setProgressMap({});
    }
    setView('home');
  }

  function handleSelectTopic(id) {
    setCurrentTopicId(id);
    setView('lesson');
  }

  async function handleQuizSubmit(score) {
    setLastScore(score);
    const topic = getTopic(currentTopicId);
    try {
      const saved = await saveProgress(
        supabase, student.id, currentTopicId, score, topic.passScore, progressMap[currentTopicId] ?? {}
      );
      setProgressMap((m) => ({ ...m, [currentTopicId]: saved }));
    } catch {
      /* 저장 실패해도 결과는 보여줌 */
    }
    setView('result');
  }

  if (isTeacher) return <TeacherDashboard />;

  const topics = computeTopics(getTopics(), progressMap);
  const currentTopic = currentTopicId ? getTopic(currentTopicId) : null;

  if (view === 'identify') return <IdentifyScreen onIdentified={handleIdentified} />;
  if (view === 'home') return <HomeScreen topics={topics} onSelectTopic={handleSelectTopic} />;
  if (view === 'lesson')
    return <LessonScreen topic={currentTopic} onStartQuiz={() => setView('quiz')} onBack={() => setView('home')} />;
  if (view === 'quiz')
    return <QuizScreen topic={currentTopic} onSubmit={handleQuizSubmit} onBack={() => setView('lesson')} />;
  if (view === 'result')
    return (
      <ResultScreen
        score={lastScore}
        passScore={currentTopic.passScore}
        onRetry={() => setView('quiz')}
        onHome={() => setView('home')}
      />
    );
  return null;
}
```

- [ ] **Step 2: 전체 테스트 실행**

Run: `npm test`
Expected: 모든 테스트 PASS (content/grading/gating/QuestionCard/QuizScreen/smoke).

- [ ] **Step 3: 학생 흐름 수동 검증**

Run: `npm run dev` → `http://localhost:5173`
1. 반 코드 `CLASS1` + 이름 `학생A` → 시작 → 홈에 "동명사" 카드(학습 가능).
2. 카드 → 레슨 → "문제 풀기" → 3문제 모두 답 → 제출.
3. **일부러 틀려** 70% 미만 → "다시 풀기" 나오는지. 다시 다 맞혀 통과 → 🎉 → 홈에서 "완료 ✓" 배지.
4. 새로고침 후 다시 `CLASS1`+`학생A` 접속 → **완료 배지 유지**(DB 저장 확인).

- [ ] **Step 4: 다중 학생 + 선생님 수동 검증**

1. 다른 브라우저(또는 시크릿창)에서 `CLASS1` + `학생B`로 접속 → 학생B는 진도 없음(따로 저장 확인).
2. `http://localhost:5173/teacher` → 반 코드 `CLASS1` 조회 → 표에 **학생A·학생B가 함께**, 동명사 점수 표시.

- [ ] **Step 5: 커밋**

```bash
git add src/App.jsx
git commit -m "feat: App 화면 연결 + /teacher 라우팅 (전체 흐름 완성)"
```

---

### Task 12: 빌드 + Vercel 배포

**Files:** (코드 변경 없음 — 배포 작업)

- [ ] **Step 1: 프로덕션 빌드 확인**

Run: `npm run build`
Expected: `dist/` 생성, 에러 없이 완료.

Run: `npm run preview` → 표시된 URL 접속 → 학생 흐름이 동일하게 동작.

- [ ] **Step 2: GitHub 저장소 연결 (선택) / Vercel 프로젝트 생성**

1. https://vercel.com 로그인 → **Add New → Project**.
2. 이 저장소를 연결(또는 `vercel` CLI 사용). Framework Preset: **Vite** 자동 감지.
3. **Environment Variables**에 `.env`와 동일하게:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.

- [ ] **Step 3: 배포 결과 수동 검증**

배포된 링크 접속 →
1. `CLASS1` + 이름으로 학생 흐름(레슨→퀴즈→통과→진도저장) 동작.
2. `<배포주소>/teacher`에서 반 진도 조회 동작.
3. 다른 기기(휴대폰 등)에서 접속해도 같은 반 진도가 보이는지.

- [ ] **Step 4: README + 마무리 커밋**

`README.md` (프로젝트 루트, 간단히):
```markdown
# 세상에서 가장 쉬운 영문법

교실용 영문법 학습 웹앱 (React + Vite + Tailwind + Supabase).

## 개발
1. `npm install`
2. `.env.example`를 `.env`로 복사하고 Supabase URL/anon key 입력
3. Supabase SQL Editor에서 `supabase/schema.sql` 실행
4. `npm run dev`

## 배포
Vercel에 연결하고 환경변수(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) 설정.

## 학생/선생님
- 학생: `/` 에서 반 코드 + 이름으로 접속
- 선생님: `/teacher` 에서 반 코드로 진도 확인
```

```bash
git add README.md
git commit -m "docs: README + 사용/배포 안내"
```

---

## Self-Review (작성자 점검)

**1. Spec 커버리지**
- 교실·여러 학생/각자 기기 → Task 8(Identify) + Task 6(students) ✓
- 진도 공용 DB 저장 → Task 5(schema) + Task 6(progress) + Task 11(저장 연결) ✓
- 선생님 확인 화면 → Task 10 + Task 11(/teacher) ✓
- 반 코드+이름 간단 로그인 → Task 8(IdentifyScreen) ✓
- 텍스트 설명 + 영상 링크 대비 → Task 2(gerund.json) + Task 8(LessonScreen video 블록) ✓
- 문제 3유형 혼합 → Task 3(채점) + Task 7(컴포넌트) ✓
- 통과 시 다음 잠금해제 → Task 4(gating) + Task 9/11 ✓
- 동명사 1주제 MVP → 전 Task ✓
- React+Tailwind / Supabase / Vercel → Task 1 / 5 / 12 ✓
- RLS·비밀키·에러처리 → Task 5(RLS) + .gitignore(Task 1) + 화면 try/catch(Task 8~11) ✓

**2. 플레이스홀더**: 없음(모든 코드/명령/기대결과 명시).

**3. 타입 일관성**: `findOrCreateStudent`/`getProgressForStudent`/`saveProgress`/`getClassProgress`/`computeTopics`/`scoreQuiz`/`isPass` 시그니처가 정의 Task와 사용 Task(App)에서 일치. 컴포넌트 props(`question,value,onChange`) 일관.

**참고(범위 밖)**: Supabase·screens 통합은 유닛 테스트 대신 수동 검증(Task 6/11/12)로 확인 — 네트워크·DB 의존이라 end-to-end 검증이 더 정확.
