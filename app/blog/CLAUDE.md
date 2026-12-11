# 블로그 페이지 — /blog, /blog/[slug]

콘텐츠는 `content/blog/<slug>.md`(Obsidian 볼트 루트 = `content/blog`)이고 파일명이 슬러그다. 이미지는
`content/blog/assets/`에 두고 본문에서 `assets/<file>`로 참조하며, `app/blog/assets/[...path]/route.ts`가
빌드 시 정적으로 서빙한다(그래서 슬러그 `assets`는 예약). 로더는 `lib/posts.ts`(`getAllPostsMeta`/`getPostBySlug`,
`react` `cache()`)이고, frontmatter(title·date·category 필수, tags, draft; category는 `개발|회고|노트` 중 하나이며 없거나 옛 값 posts/notes면 빌드 실패) 검증 실패나
위키링크(`[[ ]]`)가 있으면 **빌드를 실패**시킨다. `draft: true`는 프로덕션에서 제외되고 dev에서만 "초안" 배지로 보인다.
Obsidian 설정(`.obsidian/app.json` 등: 마크다운 링크·상대 경로·첨부 폴더 assets)은 커밋되고 나머지 `.obsidian/*`는 무시된다.
카테고리 목록·라벨·배지 색의 단일 출처는 `app/blog/lib/category.ts`(검증·필터·배지가 모두 이를 쓴다)이고, 목록의 카테고리/태그 필터는 URL 쿼리(`?category=개발&tag=AI`)와 동기화된다(쿼리는 `<Suspense>`로 감싼 `FilterQuerySync`만 `useSearchParams`로 읽는다. `BlogClient`가 직접 읽으면 `/blog` 정적 HTML에서 목록 전체가 빠진다). 상세 페이지 태그는 `/blog?tag=`로 링크된다.
마크다운·필터 순수 헬퍼(슬러그·TOC·콜아웃·위키링크·이미지 경로·태그 집계)는 `app/blog/lib/`에 있고 `pnpm test`로 검증한다.
(2026-12 Notion에서 이전 완료, Notion 패키지 제거됨.)
태그는 Obsidian 규칙을 따른다(공백·`#`·숫자만 금지, 위반 시 빌드 실패). 띄어 쓰려면 밑줄(`읽은_글`)로 쓰고
화면은 `formatTag`가 공백으로 보여준다. URL 쿼리와 필터 비교에는 원래 값(밑줄)을 쓴다.

**react-syntax-highlighter는 배럴 import 금지** — `react-syntax-highlighter`를 배럴로 import하면
refractor 언어 정의 전체(297개)가 클라이언트 번들에 딸려온다(실측: First Load JS 384kB → 개별 import
전환 후 109kB). 대신 `react-syntax-highlighter/dist/esm/prism-light`를 쓰고, 필요한 언어만
`react-syntax-highlighter/dist/esm/languages/prism/*`에서 개별 import해 `registerLanguage`한다.
각 언어 모듈이 의존 언어를 스스로 register하므로(예: `tsx` → jsx·typescript·javascript·clike·markup)
최상위 언어 몇 개만 등록해도 파생 언어까지 커버된다. 현재 등록 언어와 근거는
`app/blog/[slug]/components/MarkdownRenderer.tsx` 상단 주석 참고.

**MarkdownRenderer는 `pre`만 오버라이드하고 `code`는 건드리지 않는다** — react-markdown에서
`code` 컴포넌트를 오버라이드하면 hast 노드가 `node` prop으로 전달돼 `node="[object Object]"`가
실제 게시글 DOM에 새어 나가고, 인라인 코드까지 같은 핸들러를 타게 된다. 언어 표기 없는 코드펜스는
`<pre>` 태그를 그대로 유지해야 줄바꿈·들여쓰기가 보존된다(`<div>`로 바꾸면 `white-space` 기본값이
`normal`이라 여러 줄이 한 줄로 뭉개진다).

**표/취소선/체크박스는 `remark-gfm` 필수** — 기본 `ReactMarkdown`은 GFM 문법을 렌더하지 않고
원문 그대로 노출한다. `remarkPlugins={[remarkGfm]}`로 활성화돼 있다.

**본문 폭은 목록과 다르다(의도적, 미해결 불일치)** — 상세 페이지 본문은 `prose max-w-none` +
컨테이너 `max-w-3xl`(768px, 한글 가독성 우선)이고, 목록 페이지(`app/blog/page.tsx`)의 헤더/카드
섹션은 `max-w-4xl`(896px)이다. 통일 여부는 보류 상태로 남겨뒀으니 손대기 전에 사용자에게 확인한다.
