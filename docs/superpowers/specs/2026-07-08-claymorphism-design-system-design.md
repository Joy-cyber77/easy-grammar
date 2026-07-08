# Claymorphism 디자인 시스템 적용 — 설계 문서

- 작성일: 2026-07-08
- 상태: 설계 승인 완료 → 구현 계획(writing-plans)으로 이관
- 대상: 세상에서 가장 쉬운 영문법 MVP 앱 (기존 기능은 그대로, 시각 스타일만 교체)

## 1. 배경 / 목적

MVP 기능 구현(설계 문서: `2026-07-08-easy-grammar-design.md`)은 끝났고, 현재는 기본 Tailwind 스타일
(파란 버튼, 회색 테두리, 그림자 없음)만 입혀진 상태다. 사용자가 참고한 Claymorphism 샘플
(`open-design/design-systems/_samples-html/_claymorphism-app.html`)의 말랑한 clay 질감·
두툼한 라운딩·컬러풀한 표면 스타일을 이 앱에 적용해, 중등 대상 학습 앱에 어울리는
"깔끔하지만 말랑하고 재밌는" 톤을 완성한다.

**정본 소스 판단**: `open-design/design-systems/claymorphism/`에는 `tokens.css`(차분한 테라코타 톤)와
`DESIGN.md`(컬러값은 제네릭하지만 "playful, puffy, colorful surfaces"라는 의도 명시)가 있다. 사용자가
가리킨 샘플 HTML은 지오메트리·라운딩·모션은 `tokens.css`를 따르되, 컬러는 `DESIGN.md`의 playful 의도에
맞춰 자체 파스텔 팔레트를 새로 정의한 절충안이었다. 이 문서도 동일한 절충을 정본으로 채택한다
(사용자가 직접 지목한 샘플이 곧 승인된 레퍼런스이므로).

## 2. 범위

**포함**: 학생용 5개 화면(접속/홈/레슨/퀴즈/결과) + 문제 컴포넌트 3종(MCQ/FillBlank/OrderTokens) 전체
clay 스타일 적용. 선생님 대시보드는 색상·폰트 토큰만 적용(표는 가독성을 위해 플랫 유지).

**제외**: 새로운 인터랙션/기능 추가 없음(순수 시각 스타일 교체). 다크 모드 없음(첫 버전은 라이트만).
기존 채점·게이팅·데이터 로직 변경 없음.

## 3. 디자인 토큰 (`src/index.css`)

```css
:root {
  --bg: #e9eaf2;
  --surface: #f3f4fb;
  --ink: #2c2c54;
  --ink-2: #4a4a70;
  --muted: #8585a3;
  --primary: #5b8def;
  --primary-ink: #ffffff;
  --border-soft: #d8dbec;

  --mint: #7ed9b2; --mint-deep: #4fc596;
  --sky: #8ecbff;  --sky-deep: #5aa8f0;
  --coral: #ff9e9e; --coral-deep: #ff7f7f;
  --lemon: #ffd873; --lemon-deep: #f6a83a;
  --lav: #b6a8f5;  --lav-deep: #8a75e6;
  --pink: #ffb0d8;

  --font-display: 'Poppins', system-ui, sans-serif;
  --font-body: 'Montserrat', system-ui, sans-serif;

  --radius-sm: 14px; --radius-md: 22px; --radius-lg: 34px; --radius-pill: 9999px;
  --ease-clay: cubic-bezier(0.2, 0, 0, 1);
  --motion-fast: 150ms; --motion-base: 240ms;

  --clay: 14px 18px 36px rgba(63,63,120,0.18), -10px -10px 26px rgba(255,255,255,0.9),
          inset 5px 5px 10px rgba(255,255,255,0.75), inset -6px -8px 14px rgba(63,63,120,0.10);
  --clay-sm: 8px 10px 20px rgba(63,63,120,0.16), -6px -6px 16px rgba(255,255,255,0.9),
          inset 3px 3px 7px rgba(255,255,255,0.7), inset -4px -5px 9px rgba(63,63,120,0.10);
  --clay-press: inset 6px 6px 12px rgba(63,63,120,0.18), inset -6px -6px 12px rgba(255,255,255,0.85);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
}
```

**의미 매핑**: 완료=mint · 학습 가능=sky · 잠금=muted · 정답/통과=mint · 오답/재도전=coral ·
tip 강조=lemon.

## 4. Tailwind 확장 (`tailwind.config.js`)

`theme.extend`에 위 CSS 변수를 연결한다:

```js
theme: {
  extend: {
    colors: {
      bg: 'var(--bg)', surface: 'var(--surface)',
      ink: 'var(--ink)', 'ink-2': 'var(--ink-2)', muted: 'var(--muted)',
      primary: 'var(--primary)', 'primary-ink': 'var(--primary-ink)',
      border: { soft: 'var(--border-soft)' },
      mint: { DEFAULT: 'var(--mint)', deep: 'var(--mint-deep)' },
      sky: { DEFAULT: 'var(--sky)', deep: 'var(--sky-deep)' },
      coral: { DEFAULT: 'var(--coral)', deep: 'var(--coral-deep)' },
      lemon: { DEFAULT: 'var(--lemon)', deep: 'var(--lemon-deep)' },
      lav: { DEFAULT: 'var(--lav)', deep: 'var(--lav-deep)' },
      pink: 'var(--pink)',
    },
    borderRadius: {
      'clay-sm': 'var(--radius-sm)', 'clay-md': 'var(--radius-md)',
      'clay-lg': 'var(--radius-lg)', 'clay-pill': 'var(--radius-pill)',
    },
    boxShadow: {
      clay: 'var(--clay)', 'clay-sm': 'var(--clay-sm)', 'clay-press': 'var(--clay-press)',
    },
    fontFamily: {
      display: ['var(--font-display)'], body: ['var(--font-body)'],
    },
    transitionTimingFunction: { clay: 'var(--ease-clay)' },
  },
}
```

JSX는 계속 Tailwind 유틸리티만 쓴다 (`bg-primary`, `rounded-clay-lg`, `shadow-clay`, `font-display` 등).
`body`의 기본 폰트는 `font-body`, 제목(`h1`)은 `font-display`로 `src/index.css`의 `@layer base`에서 지정.

## 5. 공용 UI 프리미티브 (`src/components/ui/`)

### `Button.jsx`
- Props: `variant` (`'primary' | 'secondary'`, 기본 `'secondary'`), `disabled`, 나머지는 `<button>`에 전달.
- 공통: `rounded-clay-pill font-display font-semibold transition` + `hover:-translate-y-0.5 active:translate-y-0`.
- `primary`: `bg-primary text-primary-ink shadow-clay-sm` (hover 시 그림자 유지, active 시 `shadow-clay-press`).
- `secondary`: `bg-surface text-ink shadow-clay-sm`.
- `disabled`: `bg-border-soft text-muted shadow-none` (기존 `disabled:bg-gray-300`과 동일한 역할).

### `Card.jsx`
- `rounded-clay-lg bg-surface shadow-clay p-*` 래퍼. `padding` prop으로 크기 조절(기본 `p-6`).

### `Chip.jsx`
- Props: `tone` (`'mint' | 'sky' | 'muted' | 'coral' | 'lemon'`), `children`.
- 순수 표시용 `<span>`: `rounded-clay-pill px-3 py-1 text-xs font-semibold` + tone별 배경/텍스트 색. 클릭 동작이 없다.
- 클릭 가능하게 써야 하는 곳(MCQ 선택지, 순서맞추기 토큰)은 호출부에서 `<button onClick=...><Chip tone=...>…</Chip></button>`처럼 `Chip`을 `button` 안에 감싸 쓴다 — `Chip` 자체는 항상 순수 표시 컴포넌트로 유지(단일 책임).

이 3개 외 신규 프리미티브는 만들지 않는다(YAGNI) — 화면별 특수 요소(스트릭·마스코트 등)는 이번 스코프에 없음.

## 6. 화면별 적용

| 화면 | 적용 내용 |
|---|---|
| IdentifyScreen | 전체 배경 `bg-bg`, 중앙 `Card`, `h1`은 `font-display`, 인풋은 `rounded-clay-sm shadow-clay-press bg-surface` 인셋 스타일 + focus 시 `ring-4 ring-primary/30`, 버튼은 `Button variant="primary"` |
| HomeScreen | 주제 목록을 `Card`(클릭 가능한 `button` 래퍼)로, 상태 배지는 `Chip`(완료=mint, 학습가능=sky, 잠금=muted) |
| LessonScreen | text/example/tip 블록을 `Card`(example은 `bg-surface`, tip은 `bg-lemon/20` 톤)로, "문제 풀기"는 `Button variant="primary"` full width |
| QuizScreen | 진행바 트랙 `bg-surface shadow-clay-press rounded-clay-pill`, 채움 `bg-primary`, 각 문제는 `Card`, 제출 버튼은 `Button variant="primary"` (disabled 시 자동 muted) |
| ResultScreen | 중앙 `Card`, 통과 시 이모지/텍스트에 mint 톤 강조, 미달 시 coral 톤, 버튼은 `Button variant="primary"` |
| MCQ | 선택지를 `<button>`으로 감싼 `Chip`으로, 선택됨 상태는 `bg-primary/10 text-primary shadow-clay-press` |
| FillBlank | 인풋 `rounded-clay-sm shadow-clay-press bg-surface`, focus 시 `ring-4 ring-primary/30` |
| OrderTokens | 선택된 토큰 트레이는 `shadow-clay-press` 인셋 컨테이너, 풀 토큰은 `<button>`으로 감싼 `Chip`, "다시 배열"은 `text-muted underline` 유지 |
| TeacherDashboard | `font-display`/`font-body`, `text-ink`/`text-muted` 색상 토큰만 적용. 표는 기존 `border`/플랫 레이아웃 유지(가독성 우선), 검색 인풋·버튼만 `rounded-clay-sm shadow-clay-sm` |

## 7. 폰트 로딩 (`index.html`)

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Poppins:wght@600;700&display=swap" rel="stylesheet">
```

## 8. 접근성 / 모션

- `prefers-reduced-motion: reduce`일 때 transition/animation 사실상 제거(위 CSS 참고).
- 모든 인터랙션 요소에 `focus-visible` 링 유지(`ring-4 ring-primary/30`).
- **알려진 한계**: `--primary`(#5b8def) 위 흰 텍스트는 작은 글씨 기준 WCAG AA 대비(4.5:1)에 살짝 못 미칠 수 있음.
  버튼 텍스트는 항상 `font-semibold` 이상 굵기로 큰 텍스트 기준 대비(3:1)는 충족하도록 유지. 정식 운영 시
  프라이머리 컬러를 더 진하게 조정하는 것을 권장(범위 밖).

## 9. 검증 방법

1. `npm run test` — 기존 25개 테스트가 role/text/placeholder 기준이라 마크업 변경에 영향받지 않는지 확인.
2. `npm run build` — 빌드 성공 확인.
3. `npm run dev` 후 브라우저로 학생 플로우(접속→홈→레슨→퀴즈→결과) 전체를 눈으로 확인 — clay 그림자·라운딩·컬러가
   각 화면에 의도대로 반영됐는지, 인터랙션(선택/포커스/비활성) 상태가 잘 보이는지.
4. `/teacher` 화면에서 표 가독성이 유지되는지 확인.
5. 좁은 화면(모바일 폭)에서 레이아웃 깨짐 없는지 확인.

## 10. 범위 밖 (YAGNI)

- 다크 모드, 애니메이션 마스코트/스트릭 등 마케팅형 장식 요소.
- Button/Card/Chip 외 추가 프리미티브(스코프에 없는 화면 요소 생기기 전까지 보류).
- 프라이머리 컬러 대비 재조정(운영 단계 이후 필요 시 별도 진행).
