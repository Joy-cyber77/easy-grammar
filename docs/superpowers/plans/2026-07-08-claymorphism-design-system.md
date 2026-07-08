# Claymorphism 디자인 시스템 적용 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 기존 기능은 그대로 둔 채, 학생용 5개 화면 + 문제 컴포넌트 3종에 Claymorphism(clay 그림자·두툼한 라운딩·컬러풀한 팔레트) 시각 스타일을 적용하고, 선생님 대시보드는 색상/폰트 토큰만 절제되게 입힌다.

**Architecture:** `src/index.css`에 CSS 커스텀 프로퍼티로 디자인 토큰을 정의하고 `tailwind.config.js`에서 이를 Tailwind 유틸리티(`bg-primary`, `rounded-clay-lg`, `shadow-clay` 등)로 노출한다. `src/components/ui/`에 Button/Card/Chip 3개 공용 프리미티브를 만들고, 각 화면·문제 컴포넌트가 이를 사용해 마크업만 교체한다(로직 변경 없음).

**Tech Stack:** React 18 + Vite + Tailwind CSS 3.4 + Vitest/@testing-library/react (기존 스택 그대로, 신규 의존성 없음).

## Global Constraints

- 기존 기능/로직 변경 금지 — 순수 시각 스타일 교체만 한다.
- 다크 모드 미지원(라이트 전용).
- 새 UI 프리미티브는 Button/Card/Chip 3개로 한정한다(YAGNI) — 추가 프리미티브를 만들지 않는다.
- 선생님 대시보드(TeacherDashboard)는 표를 기존 플랫 레이아웃 그대로 유지하고, 색상/폰트 토큰과 검색 바(입력창+버튼)만 clay 스타일을 적용한다.
- `prefers-reduced-motion: reduce`일 때 transition/animation을 사실상 제거한다.
- 폰트는 Google Fonts에서 Poppins(600, 700) + Montserrat(400, 500, 600, 700)를 로드한다.
- 기존 테스트 25개는 role/text/placeholder 기준으로 작성돼 있어 마크업 변경에 영향받지 않아야 한다 — 각 작업 후 전체 스위트가 계속 통과해야 한다.
- 참고 설계 문서: `docs/superpowers/specs/2026-07-08-claymorphism-design-system-design.md`

---

### Task 1: 디자인 토큰 + Tailwind 확장 + 폰트 로딩

**Files:**
- Modify: `src/index.css`
- Modify: `tailwind.config.js`
- Modify: `index.html`

**Interfaces:**
- Produces: CSS 커스텀 프로퍼티 전체 세트(`--bg`, `--surface`, `--ink`, `--ink-2`, `--muted`, `--primary`, `--primary-ink`, `--border-soft`, `--mint`/`--mint-deep`, `--sky`/`--sky-deep`, `--coral`/`--coral-deep`, `--lemon`/`--lemon-deep`, `--lav`/`--lav-deep`, `--pink`, `--font-display`, `--font-body`, `--radius-sm/md/lg/pill`, `--ease-clay`, `--clay`, `--clay-sm`, `--clay-press`)와 Tailwind 유틸리티(`bg-bg`, `bg-surface`, `text-ink`, `text-ink-2`, `text-muted`, `bg-primary`, `text-primary-ink`, `bg-soft`, `bg-mint`/`text-mint-deep`, `bg-sky`/`text-sky-deep`, `bg-coral`/`text-coral-deep`, `bg-lemon`/`text-lemon-deep`, `bg-lav`/`text-lav-deep`, `bg-pink`, `rounded-clay-sm/md/lg/pill`, `shadow-clay`/`shadow-clay-sm`/`shadow-clay-press`, `font-display`, `font-body`, `ease-clay`) — 이후 모든 작업이 이 클래스들을 사용한다.
- 이 작업이 끝나야 Task 2 이후가 실제 clay 색상/그림자를 렌더할 수 있다(그 전까진 클래스는 있어도 값이 없어 무의미).

- [ ] **Step 1: `src/index.css`를 아래 내용으로 교체**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: #e9eaf2;
  --surface: #f3f4fb;
  --ink: #2c2c54;
  --ink-2: #4a4a70;
  --muted: #8585a3;
  --primary: #5b8def;
  --primary-ink: #ffffff;
  --border-soft: #d8dbec;

  --mint: #7ed9b2;
  --mint-deep: #4fc596;
  --sky: #8ecbff;
  --sky-deep: #5aa8f0;
  --coral: #ff9e9e;
  --coral-deep: #ff7f7f;
  --lemon: #ffd873;
  --lemon-deep: #f6a83a;
  --lav: #b6a8f5;
  --lav-deep: #8a75e6;
  --pink: #ffb0d8;

  --font-display: 'Poppins', system-ui, sans-serif;
  --font-body: 'Montserrat', system-ui, sans-serif;

  --radius-sm: 14px;
  --radius-md: 22px;
  --radius-lg: 34px;
  --radius-pill: 9999px;

  --ease-clay: cubic-bezier(0.2, 0, 0, 1);

  --clay: 14px 18px 36px rgba(63, 63, 120, 0.18), -10px -10px 26px rgba(255, 255, 255, 0.9),
    inset 5px 5px 10px rgba(255, 255, 255, 0.75), inset -6px -8px 14px rgba(63, 63, 120, 0.1);
  --clay-sm: 8px 10px 20px rgba(63, 63, 120, 0.16), -6px -6px 16px rgba(255, 255, 255, 0.9),
    inset 3px 3px 7px rgba(255, 255, 255, 0.7), inset -4px -5px 9px rgba(63, 63, 120, 0.1);
  --clay-press: inset 6px 6px 12px rgba(63, 63, 120, 0.18), inset -6px -6px 12px rgba(255, 255, 255, 0.85);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}

@layer base {
  body {
    @apply bg-bg text-ink-2 font-body;
  }
  h1,
  h2,
  h3 {
    @apply font-display text-ink;
  }
}
```

- [ ] **Step 2: `tailwind.config.js`를 아래 내용으로 교체**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        muted: 'var(--muted)',
        primary: 'var(--primary)',
        'primary-ink': 'var(--primary-ink)',
        soft: 'var(--border-soft)',
        mint: { DEFAULT: 'var(--mint)', deep: 'var(--mint-deep)' },
        sky: { DEFAULT: 'var(--sky)', deep: 'var(--sky-deep)' },
        coral: { DEFAULT: 'var(--coral)', deep: 'var(--coral-deep)' },
        lemon: { DEFAULT: 'var(--lemon)', deep: 'var(--lemon-deep)' },
        lav: { DEFAULT: 'var(--lav)', deep: 'var(--lav-deep)' },
        pink: 'var(--pink)',
      },
      borderRadius: {
        'clay-sm': 'var(--radius-sm)',
        'clay-md': 'var(--radius-md)',
        'clay-lg': 'var(--radius-lg)',
        'clay-pill': 'var(--radius-pill)',
      },
      boxShadow: {
        clay: 'var(--clay)',
        'clay-sm': 'var(--clay-sm)',
        'clay-press': 'var(--clay-press)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
      },
      transitionTimingFunction: {
        clay: 'var(--ease-clay)',
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 3: `index.html`에 Google Fonts 로드 추가**

`<head>` 안, `<title>` 태그 다음 줄에 추가:

```html
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Poppins:wght@600;700&display=swap"
      rel="stylesheet"
    />
```

전체 `index.html`은 다음과 같아야 한다:

```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>세상에서 가장 쉬운 영문법</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Poppins:wght@600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 4: 빌드로 토큰이 실제 반영됐는지 확인**

Run: `npm run build && grep -c "radius-lg" dist/assets/*.css`
Expected: `1` 이상의 숫자 출력 (index.css의 `--radius-lg` 값이 빌드 결과물에 포함됨을 의미).

- [ ] **Step 5: 기존 테스트가 여전히 통과하는지 확인**

Run: `npm run test`
Expected: 기존 25개 테스트 전부 PASS (마크업 변경 없이 토큰만 추가했으므로 영향 없음).

- [ ] **Step 6: Commit**

```bash
git add src/index.css tailwind.config.js index.html
git commit -m "style: clay 디자인 토큰 + Tailwind 확장 + 폰트 로딩"
```

---

### Task 2: Button 공용 컴포넌트

**Files:**
- Create: `src/components/ui/Button.jsx`
- Test: `src/components/ui/Button.test.jsx`

**Interfaces:**
- Consumes: Task 1의 Tailwind 토큰 클래스(`bg-primary`, `text-primary-ink`, `bg-surface`, `text-ink`, `shadow-clay-sm`, `shadow-clay-press`, `bg-soft`, `text-muted`, `rounded-clay-pill`, `font-display`, `ease-clay`).
- Produces: `export default function Button({ variant = 'secondary', disabled, className = '', children, ...props })` — `variant`는 `'primary' | 'secondary'`. `<button type="button">` 을 렌더하며 `disabled`·`onClick` 등 나머지 props는 그대로 `<button>`에 전달된다. Task 5~13이 이 컴포넌트를 `import Button from '../components/ui/Button'` (screens) 또는 `'./ui/Button'` (components) 로 가져다 쓴다.

- [ ] **Step 1: 실패하는 테스트 작성**

`src/components/ui/Button.test.jsx`:

```jsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from './Button';

describe('Button', () => {
  it('클릭 시 onClick 호출', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>확인</Button>);
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('disabled면 클릭해도 onClick 호출 안 됨', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        확인
      </Button>
    );
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/ui/Button.test.jsx`
Expected: FAIL — `Button.jsx` 파일이 없어 모듈을 찾을 수 없다는 에러.

- [ ] **Step 3: 구현**

`src/components/ui/Button.jsx`:

```jsx
const VARIANT = {
  primary: 'bg-primary text-primary-ink shadow-clay-sm active:shadow-clay-press',
  secondary: 'bg-surface text-ink shadow-clay-sm active:shadow-clay-press',
};

export default function Button({ variant = 'secondary', disabled, className = '', children, ...props }) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`rounded-clay-pill px-6 py-3 font-display font-semibold transition duration-150 ease-clay hover:-translate-y-0.5 active:translate-y-0 disabled:translate-y-0 disabled:bg-soft disabled:text-muted disabled:shadow-none ${VARIANT[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/ui/Button.test.jsx`
Expected: PASS (2/2).

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/Button.jsx src/components/ui/Button.test.jsx
git commit -m "feat: Button 공용 컴포넌트"
```

---

### Task 3: Card 공용 컴포넌트

**Files:**
- Create: `src/components/ui/Card.jsx`
- Test: `src/components/ui/Card.test.jsx`

**Interfaces:**
- Consumes: Task 1의 `bg-surface`, `shadow-clay`, `rounded-clay-lg`.
- Produces: `export default function Card({ padding = 'p-6', className = '', children, ...props })` — `<div>` 래퍼, `padding`으로 내부 여백만 조절(그림자·라운딩·배경은 항상 고정). Task 5~9가 사용.

- [ ] **Step 1: 실패하는 테스트 작성**

`src/components/ui/Card.test.jsx`:

```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Card from './Card';

describe('Card', () => {
  it('children을 렌더한다', () => {
    render(<Card>안녕</Card>);
    expect(screen.getByText('안녕')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/ui/Card.test.jsx`
Expected: FAIL — `Card.jsx` 파일이 없어 모듈을 찾을 수 없다는 에러.

- [ ] **Step 3: 구현**

`src/components/ui/Card.jsx`:

```jsx
export default function Card({ padding = 'p-6', className = '', children, ...props }) {
  return (
    <div className={`rounded-clay-lg bg-surface shadow-clay ${padding} ${className}`} {...props}>
      {children}
    </div>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/ui/Card.test.jsx`
Expected: PASS (1/1).

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/Card.jsx src/components/ui/Card.test.jsx
git commit -m "feat: Card 공용 컴포넌트"
```

---

### Task 4: Chip 공용 컴포넌트

**Files:**
- Create: `src/components/ui/Chip.jsx`
- Test: `src/components/ui/Chip.test.jsx`

**Interfaces:**
- Consumes: Task 1의 `bg-mint/deep`, `bg-sky/deep`, `bg-coral/deep`, `bg-lemon/deep`, `bg-soft`, `text-muted`, `rounded-clay-pill`.
- Produces: `export default function Chip({ tone = 'muted', className = '', children })` — `tone`은 `'mint' | 'sky' | 'coral' | 'lemon' | 'muted'`. 순수 표시용 `<span>`이며 클릭 동작이 없다(클릭 가능하게 쓰려면 호출부가 `<button>`으로 감싼다). Task 6, 12가 사용.

- [ ] **Step 1: 실패하는 테스트 작성**

`src/components/ui/Chip.test.jsx`:

```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Chip from './Chip';

describe('Chip', () => {
  it('children을 렌더하고 button role이 없다', () => {
    render(<Chip tone="mint">완료</Chip>);
    expect(screen.getByText('완료')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/ui/Chip.test.jsx`
Expected: FAIL — `Chip.jsx` 파일이 없어 모듈을 찾을 수 없다는 에러.

- [ ] **Step 3: 구현**

`src/components/ui/Chip.jsx`:

```jsx
const TONE = {
  mint: 'bg-mint/25 text-mint-deep',
  sky: 'bg-sky/25 text-sky-deep',
  coral: 'bg-coral/25 text-coral-deep',
  lemon: 'bg-lemon/25 text-lemon-deep',
  muted: 'bg-soft text-muted',
};

export default function Chip({ tone = 'muted', className = '', children }) {
  return <span className={`rounded-clay-pill px-3 py-1 text-xs font-semibold ${TONE[tone]} ${className}`}>{children}</span>;
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/ui/Chip.test.jsx`
Expected: PASS (1/1).

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/Chip.jsx src/components/ui/Chip.test.jsx
git commit -m "feat: Chip 공용 컴포넌트"
```

---

### Task 5: IdentifyScreen clay 스타일 적용

**Files:**
- Modify: `src/screens/IdentifyScreen.jsx`

**Interfaces:**
- Consumes: `Button`(Task 2), `Card`(Task 3).
- 이 화면에 대한 별도 테스트 파일은 없다 — 전체 스위트 회귀만 확인한다.

- [ ] **Step 1: `src/screens/IdentifyScreen.jsx`를 아래 내용으로 교체**

```jsx
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { findOrCreateStudent } from '../lib/students';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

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
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="mx-auto flex w-full max-w-md flex-col gap-4">
        <h1 className="text-2xl font-bold">세상에서 가장 쉬운 영문법</h1>
        <p className="text-muted">반 코드와 이름을 입력하고 시작하세요.</p>
        <input
          className="rounded-clay-sm bg-bg px-4 py-3 shadow-clay-press outline-none focus:ring-4 focus:ring-primary/30"
          placeholder="반 코드 (예: CLASS1)"
          value={classCode}
          onChange={(e) => setClassCode(e.target.value)}
        />
        <input
          className="rounded-clay-sm bg-bg px-4 py-3 shadow-clay-press outline-none focus:ring-4 focus:ring-primary/30"
          placeholder="이름"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {error && <p className="text-sm text-coral-deep">{error}</p>}
        <Button
          variant="primary"
          className="w-full"
          disabled={loading || !classCode.trim() || !name.trim()}
          onClick={handleStart}
        >
          {loading ? '접속 중…' : '시작하기'}
        </Button>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 3: Commit**

```bash
git add src/screens/IdentifyScreen.jsx
git commit -m "style: 접속 화면 clay 스타일 적용"
```

---

### Task 6: HomeScreen clay 스타일 적용

**Files:**
- Modify: `src/screens/HomeScreen.jsx`

**Interfaces:**
- Consumes: `Card`(Task 3), `Chip`(Task 4).
- 별도 테스트 파일 없음 — 전체 스위트 회귀만 확인.

- [ ] **Step 1: `src/screens/HomeScreen.jsx`를 아래 내용으로 교체**

```jsx
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';

const BADGE = {
  completed: { text: '완료 ✓', tone: 'mint' },
  unlocked: { text: '학습 가능', tone: 'sky' },
  locked: { text: '준비 중 🔒', tone: 'muted' },
};

export default function HomeScreen({ topics, onSelectTopic }) {
  return (
    <div className="mx-auto min-h-screen max-w-md p-6">
      <h1 className="mb-4 text-xl font-bold">주제를 골라 학습을 시작하세요</h1>
      <div className="grid gap-3">
        {topics.map((t) => {
          const badge = BADGE[t.status];
          const disabled = t.status === 'locked';
          return (
            <button
              key={t.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectTopic(t.id)}
              className={`text-left transition ${disabled ? 'opacity-50' : 'hover:-translate-y-0.5'}`}
            >
              <Card padding="p-4" className="flex items-center justify-between">
                <span className="font-semibold text-ink">{t.title}</span>
                <Chip tone={badge.tone}>{badge.text}</Chip>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 3: Commit**

```bash
git add src/screens/HomeScreen.jsx
git commit -m "style: 홈 화면 clay 스타일 적용"
```

---

### Task 7: LessonScreen clay 스타일 적용

**Files:**
- Modify: `src/screens/LessonScreen.jsx`

**Interfaces:**
- Consumes: `Card`(Task 3), `Button`(Task 2).
- 별도 테스트 파일 없음 — 전체 스위트 회귀만 확인.

- [ ] **Step 1: `src/screens/LessonScreen.jsx`를 아래 내용으로 교체**

```jsx
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

function Block({ block }) {
  switch (block.type) {
    case 'text':
      return <p className="leading-relaxed">{block.text}</p>;
    case 'example':
      return (
        <Card padding="p-3">
          <p className="font-medium text-ink">{block.en}</p>
          <p className="text-sm text-muted">{block.ko}</p>
        </Card>
      );
    case 'tip':
      return <div className="rounded-clay-md bg-lemon/20 p-3 text-sm shadow-clay-sm">💡 {block.text}</div>;
    case 'video':
      return block.url ? (
        <a href={block.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline">
          ▶ 영상 보기
        </a>
      ) : null;
    default:
      return null;
  }
}

export default function LessonScreen({ topic, onStartQuiz, onBack }) {
  return (
    <div className="mx-auto max-w-md space-y-4 p-6">
      <button type="button" onClick={onBack} className="text-sm text-muted">
        ← 주제 목록
      </button>
      <h1 className="text-2xl font-bold">{topic.title}</h1>
      <div className="space-y-3">
        {topic.lesson.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </div>
      <Button variant="primary" className="w-full" onClick={onStartQuiz}>
        문제 풀기
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 3: Commit**

```bash
git add src/screens/LessonScreen.jsx
git commit -m "style: 레슨 화면 clay 스타일 적용"
```

---

### Task 8: QuizScreen clay 스타일 적용

**Files:**
- Modify: `src/screens/QuizScreen.jsx`
- Test (기존, 변경 없음): `src/screens/QuizScreen.test.jsx`

**Interfaces:**
- Consumes: `Card`(Task 3), `Button`(Task 2), `QuestionCard`(Task 10에서 내부 스타일만 바뀜, prop 시그니처 동일).

- [ ] **Step 1: `src/screens/QuizScreen.jsx`를 아래 내용으로 교체**

```jsx
import { useState } from 'react';
import QuestionCard from '../components/QuestionCard';
import { scoreQuiz } from '../lib/grading';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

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
      <button type="button" onClick={onBack} className="text-sm text-muted">
        ← 레슨으로
      </button>
      <div className="h-3 w-full rounded-clay-pill bg-surface shadow-clay-press">
        <div
          className="h-3 rounded-clay-pill bg-primary transition-all"
          style={{ width: `${(answeredCount / topic.questions.length) * 100}%` }}
        />
      </div>
      {topic.questions.map((q) => (
        <Card key={q.id} padding="p-4">
          <QuestionCard question={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />
        </Card>
      ))}
      <Button
        variant="primary"
        className="w-full"
        disabled={!allAnswered}
        onClick={() => onSubmit(scoreQuiz(topic.questions, answers))}
      >
        {allAnswered ? '제출하기' : '모든 문제에 답하세요'}
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: 기존 QuizScreen 테스트 통과 확인**

Run: `npx vitest run src/screens/QuizScreen.test.jsx`
Expected: PASS (1/1) — role/text 기준 쿼리라 마크업 변경 영향 없음.

- [ ] **Step 3: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 4: Commit**

```bash
git add src/screens/QuizScreen.jsx
git commit -m "style: 퀴즈 화면 clay 스타일 적용"
```

---

### Task 9: ResultScreen clay 스타일 적용

**Files:**
- Modify: `src/screens/ResultScreen.jsx`

**Interfaces:**
- Consumes: `Card`(Task 3), `Button`(Task 2), 기존 `isPass`(`../lib/grading`, 변경 없음).
- 별도 테스트 파일 없음 — 전체 스위트 회귀만 확인.

- [ ] **Step 1: `src/screens/ResultScreen.jsx`를 아래 내용으로 교체**

```jsx
import { isPass } from '../lib/grading';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export default function ResultScreen({ score, passScore, onRetry, onHome }) {
  const passed = isPass(score, passScore);
  const percent = Math.round(score * 100);
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="mx-auto flex w-full max-w-md flex-col items-center gap-4 text-center">
        <div className="text-5xl">{passed ? '🎉' : '💪'}</div>
        <h1 className={`text-2xl font-bold ${passed ? 'text-mint-deep' : 'text-coral-deep'}`}>
          {passed ? '통과했어요!' : '조금만 더!'}
        </h1>
        <p className="text-muted">
          점수: {percent}점 (통과 기준 {Math.round(passScore * 100)}점)
        </p>
        {passed ? (
          <Button variant="primary" className="w-full" onClick={onHome}>
            주제 목록으로
          </Button>
        ) : (
          <Button variant="primary" className="w-full" onClick={onRetry}>
            다시 풀기
          </Button>
        )}
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 3: Commit**

```bash
git add src/screens/ResultScreen.jsx
git commit -m "style: 결과 화면 clay 스타일 적용"
```

---

### Task 10: MCQ + QuestionCard 폴백 clay 스타일 적용

**Files:**
- Modify: `src/components/MCQ.jsx`
- Modify: `src/components/QuestionCard.jsx`
- Test (기존, 변경 없음): `src/components/QuestionCard.test.jsx`

**Interfaces:**
- `MCQ`/`QuestionCard`의 props 시그니처는 변경하지 않는다(`{ question, value, onChange }`).

- [ ] **Step 1: `src/components/MCQ.jsx`를 아래 내용으로 교체**

```jsx
export default function MCQ({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium text-ink">{question.prompt}</p>
      <div className="grid gap-2">
        {question.choices.map((choice) => {
          const selected = value === choice;
          return (
            <button
              key={choice}
              type="button"
              onClick={() => onChange(choice)}
              className={`rounded-clay-sm px-4 py-3 text-left font-semibold transition ${
                selected
                  ? 'bg-primary/10 text-primary shadow-clay-press'
                  : 'bg-surface text-ink shadow-clay-sm hover:-translate-y-0.5'
              }`}
            >
              {choice}
            </button>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: `src/components/QuestionCard.jsx`를 아래 내용으로 교체**

```jsx
import MCQ from './MCQ';
import FillBlank from './FillBlank';
import OrderTokens from './OrderTokens';

export default function QuestionCard({ question, value, onChange }) {
  switch (question.type) {
    case 'mcq':
      return <MCQ question={question} value={value} onChange={onChange} />;
    case 'fill':
      return <FillBlank question={question} value={value} onChange={onChange} />;
    case 'order':
      return <OrderTokens question={question} value={value} onChange={onChange} />;
    default:
      return <p className="text-coral-deep">알 수 없는 문제 유형: {question.type}</p>;
  }
}
```

- [ ] **Step 3: 기존 QuestionCard 테스트 통과 확인**

Run: `npx vitest run src/components/QuestionCard.test.jsx`
Expected: PASS (2/2).

- [ ] **Step 4: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 5: Commit**

```bash
git add src/components/MCQ.jsx src/components/QuestionCard.jsx
git commit -m "style: MCQ 문제 컴포넌트 clay 스타일 적용"
```

---

### Task 11: FillBlank clay 스타일 적용

**Files:**
- Modify: `src/components/FillBlank.jsx`
- Test (기존, 변경 없음): `src/components/QuestionCard.test.jsx` (fill 케이스가 여기 포함됨)

**Interfaces:**
- props 시그니처 변경 없음(`{ question, value, onChange }`). placeholder 텍스트 `'정답 입력'`은 반드시 유지(기존 테스트가 `getByPlaceholderText('정답 입력')`로 조회).

- [ ] **Step 1: `src/components/FillBlank.jsx`를 아래 내용으로 교체**

```jsx
export default function FillBlank({ question, value, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium text-ink">{question.prompt}</p>
      <input
        type="text"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="정답 입력"
        className="w-full rounded-clay-sm bg-bg px-4 py-3 shadow-clay-press outline-none focus:ring-4 focus:ring-primary/30"
      />
    </div>
  );
}
```

- [ ] **Step 2: 기존 QuestionCard 테스트 통과 확인**

Run: `npx vitest run src/components/QuestionCard.test.jsx`
Expected: PASS (2/2).

- [ ] **Step 3: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 4: Commit**

```bash
git add src/components/FillBlank.jsx
git commit -m "style: 빈칸 문제 컴포넌트 clay 스타일 적용"
```

---

### Task 12: OrderTokens clay 스타일 적용

**Files:**
- Modify: `src/components/OrderTokens.jsx`

**Interfaces:**
- Consumes: `Chip`(Task 4). props 시그니처 변경 없음(`{ question, value, onChange }`).
- 별도 테스트 파일 없음 — 전체 스위트 회귀만 확인.

- [ ] **Step 1: `src/components/OrderTokens.jsx`를 아래 내용으로 교체**

```jsx
import Chip from './ui/Chip';

export default function OrderTokens({ question, value, onChange }) {
  const chosen = value ?? [];
  const pool = question.tokens.filter((t) => !chosen.includes(t));
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium text-ink">{question.prompt}</p>
      <div className="flex min-h-[3rem] flex-wrap gap-2 rounded-clay-sm bg-bg p-3 shadow-clay-press">
        {chosen.map((t) => (
          <Chip key={t} tone="sky">
            {t}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {pool.map((t) => (
          <button key={t} type="button" onClick={() => onChange([...chosen, t])}>
            <Chip tone="muted" className="transition hover:-translate-y-0.5">
              {t}
            </Chip>
          </button>
        ))}
      </div>
      {chosen.length > 0 && (
        <button type="button" onClick={() => onChange([])} className="text-sm text-muted underline">
          다시 배열
        </button>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 3: Commit**

```bash
git add src/components/OrderTokens.jsx
git commit -m "style: 순서맞추기 문제 컴포넌트 clay 스타일 적용"
```

---

### Task 13: TeacherDashboard 절제된 clay 스타일 적용

**Files:**
- Modify: `src/screens/TeacherDashboard.jsx`

**Interfaces:**
- Consumes: `Button`(Task 2). 표 구조·로직은 그대로 유지.
- 별도 테스트 파일 없음 — 전체 스위트 회귀만 확인.

- [ ] **Step 1: `src/screens/TeacherDashboard.jsx`를 아래 내용으로 교체**

```jsx
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { getClassProgress } from '../lib/progress';
import { getTopics } from '../lib/content';
import Button from '../components/ui/Button';

export default function TeacherDashboard() {
  const [code, setCode] = useState('');
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const topics = getTopics();

  async function load() {
    setError('');
    setLoading(true);
    try {
      setRows(await getClassProgress(supabase, code));
    } catch {
      setError('진도를 불러오지 못했어요. 반 코드와 연결 상태를 확인하세요.');
    } finally {
      setLoading(false);
    }
  }

  const byStudent = {};
  for (const r of rows ?? []) {
    byStudent[r.name] = byStudent[r.name] || {};
    byStudent[r.name][r.topic_id] = r;
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">선생님 — 반 진도 확인</h1>
      <div className="mb-4 flex gap-2">
        <input
          className="flex-1 rounded-clay-sm bg-surface px-4 py-2 shadow-clay-sm outline-none focus:ring-4 focus:ring-primary/30"
          placeholder="반 코드"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <Button variant="primary" disabled={loading || !code.trim()} onClick={load}>
          {loading ? '불러오는 중…' : '조회'}
        </Button>
      </div>

      {error && <p className="mb-4 text-sm text-coral-deep">{error}</p>}

      {rows && Object.keys(byStudent).length === 0 && <p className="text-muted">진도 기록이 없어요.</p>}

      {rows && Object.keys(byStudent).length > 0 && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-2 text-left">학생</th>
              {topics.map((t) => (
                <th key={t.id} className="p-2 text-left">
                  {t.title}
                </th>
              ))}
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

- [ ] **Step 2: 전체 테스트 스위트 회귀 확인**

Run: `npm run test`
Expected: 전체 PASS, 실패 없음.

- [ ] **Step 3: Commit**

```bash
git add src/screens/TeacherDashboard.jsx
git commit -m "style: 선생님 대시보드 절제된 clay 스타일 적용"
```

---

### Task 14: 최종 통합 검증

**Files:** 없음(검증 전용, 코드 변경 없음)

**Interfaces:** 없음.

- [ ] **Step 1: 전체 테스트 스위트 실행**

Run: `npm run test`
Expected: 전체 PASS (기존 25개 + Button 2개 + Card 1개 + Chip 1개 = 29개), 실패 없음.

- [ ] **Step 2: 프로덕션 빌드 확인**

Run: `npm run build`
Expected: 에러 없이 빌드 성공.

- [ ] **Step 3: 수동 시각 확인 (사람이 직접)**

Run: `npm run dev`
학생 플로우(접속→홈→레슨→퀴즈→결과)와 `/teacher` 화면을 브라우저로 열어:
- clay 그림자·라운딩·컬러가 각 화면에 의도대로 반영됐는지
- 선택/포커스/비활성 상태가 잘 보이는지
- 모바일 폭에서 레이아웃이 깨지지 않는지
- `/teacher`에서 표 가독성이 유지되는지
를 눈으로 확인한다. 이 단계는 자동화되지 않으므로 반드시 사람이 직접 확인해야 한다.

- [ ] **Step 4: `git status`로 정리 상태 확인**

Run: `git status`
Expected: `nothing to commit, working tree clean` (Task 1~13에서 이미 전부 커밋됨).

---
