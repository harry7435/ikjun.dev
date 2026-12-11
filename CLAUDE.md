# CLAUDE.md

ikjun.dev — 개인 포트폴리오 (Next.js 15 App Router · TypeScript · Tailwind · framer-motion).

## Git Workflow

- 이 저장소는 **`main`에서 직접 작업**한다. 별도 지시가 없으면 feature 브랜치/PR 없이 `main`에 커밋한다.
  사용자가 명시적으로 요청하면 feature 브랜치 + PR로 작업할 수 있다(예: 배드민턴 히어로 PR #2).
- 커밋/푸시/머지는 사용자가 요청하거나 승인할 때만 수행한다.
- 커밋 메시지에 `Co-Authored-By` 트레일러를 붙이지 않는다.

## 영역별 규칙

세부 규칙은 해당 폴더의 `CLAUDE.md`에 있고, 그 폴더의 파일을 읽을 때 함께 불러와진다.
폴더 밖 파일만 고칠 때도 관련 영역이면 먼저 읽는다.

| 영역 | 파일 | 폴더 밖에서 함께 고치는 것 |
|---|---|---|
| /about 인터랙티브 효과 | `app/about/CLAUDE.md` | `app/hooks/useInteractiveEnabled.ts` |
| About 데이터·블로그 글 작성 | `content/CLAUDE.md` | |
| 홈 배드민턴 코트 | `app/components/court/CLAUDE.md` | `tailwind.config.ts`의 `court`·`serve` 화면, `app/hooks/useCourtEnabled.ts`·`useServeCourtEnabled.ts`·`prefersReducedMotion.ts` |
| 블로그 렌더링 | `app/blog/CLAUDE.md` | `lib/posts.ts`, `lib/types/post.ts` |
| 분석 트래킹 | `app/components/analytics/CLAUDE.md` | |

## 공통 규칙

**무의존성 정책** — 새 효과에 npm 패키지를 추가하기 전에 이미 설치된 라이브러리로 가능한지 먼저 확인한다.
`framer-motion`(설치됨)이 지금까지의 모든 애니메이션(틸트·오버레이·AnimatePresence)을 커버한다.
(예외: 홈 3D 셔틀용 `three`, 블로그 frontmatter용 `gray-matter`. 근거는 각 영역 문서.)

## 검증 루틴

컴포넌트 수정 후: `pnpm lint` → `pnpm build` → (필요 시) `pnpm dev`로 `/about` 실제 렌더 확인.
블로그 빌드는 더 이상 Notion env가 필요 없다.

`.prettierrc`(singleQuote: false, trailingComma: es5)와 `.prettierignore`가 저장소에 있다(2026-09 추가,
기존 코드는 큰따옴표 기준). 에디터가 이와 다른 전역 prettier 설정(예: 작은따옴표)을 쓰면 저장할 때마다
포맷이 이 로컬 설정과 충돌하니, 이 프로젝트에서는 로컬 `.prettierrc`가 우선 적용되는지 확인한다.
