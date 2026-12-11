# 홈 — 배드민턴 히어로

`app/components/court/`. 물리·게임(`physics.ts`)과 팝오버 상태(`popover.ts`)는 순수 TS이고
`pnpm test`(`node --test`, 의존성 없음)로 검증한다 — 이 두 파일엔 DOM·three·React import 금지,
테스트는 형제 모듈을 `.ts` 확장자 포함해 import한다(`tsconfig`의 `allowImportingTsExtensions`).

**three는 무의존성 정책의 예외**(홈 3D 셔틀 렌더 전용). `three`는 `scene.ts`에서만 import하고,
`CourtHero`가 게이트 통과 후 idle 시점에 `import("./scene")`로만 불러온다. 다른 파일이 three나
`scene.ts`를 정적 import하면 three(~147kB gzip)가 홈 First Load JS에 섞인다.
로딩 중엔 `CourtLayer`(코트만, 순수 `courtView.ts`로 3D와 같은 투영 — three import 금지, `courtView.ts`와
`scene.ts`는 함께 수정)가 보이고, 링·라켓·셔틀은 준비 후 단계적으로 등장한다(링크도 이때 나타남).
`StaticCourt`(링크 포함 SVG)는 실패/컨텍스트 손실 때만 보인다. 로딩 중 이동은 헤더/카드로 한다
(셔틀 명중은 자동 이동이 아니라 "이동할까요?" 팝오버).

**타깃 링과 팝오버(PC·모바일 공통)** — 팝오버는 **처음 맞은 링**에 고정되므로 링은 같은 x에 세로로 쌓는다
(About 위·Blog 아래, 높이로 노릴 링을 고름). 대각선 배치는 먼 링으로 가는 궤적이 가까운 링을 먼저 지나 사실상 못 맞힌다.
링 배치를 바꾸면 "아무 링이나 맞음"이 아니라 **처음 맞은 링** 기준 도달성 테스트(`physics.test.ts`)를 함께 고친다.
PC "링 위" 팝오버는 고정 헤더 아래로 클램프한다(1280×720 등 낮은 노트북 화면에서 헤더에 가려짐).

**코트는 PC 전용** — Tailwind `court` 화면(`tailwind.config.ts`, `useCourtEnabled`와 같은 조건의 raw 미디어쿼리 `(hover: hover) and (pointer: fine)`)으로
레이아웃을 CSS가 결정하므로 CLS가 없다. **홈 코트는 reduced-motion을 표시 조건에서 보지 않는다**(삼성 "애니메이션 삭제"·카카오톡 인앱 등
Android가 reduce를 보고해도 코트를 보여준다). 그래서 홈 PC 코트는 `useInteractiveEnabled`(/about 효과용, reduce면 정적)가 아니라
전용 훅 `app/hooks/useCourtEnabled.ts`를 쓴다 — `useInteractiveEnabled`는 /about 전용으로 두고 홈에서 쓰지 않는다.
터치/모바일/태블릿은 원래의 텍스트+카드 홈 + 서브 코트를 보고(`#court-stage`는 `display:none`, three 미로딩), 히어로의 About/Blog 버튼은 없다.
미디어쿼리와 훅 조건은 항상 함께 수정한다.

**reduced-motion 시 동작(홈 코트 공통)** — `prefers-reduced-motion: reduce`면 **스스로 시작되는 모션만** 끈다. 사용자 동작에 따른 움직임
(라켓 당김·스윙·셔틀 비행·궤적 미리보기·타격 파티클)은 유지한다. 끄는 것: PC 등장 연출(링·라켓·셔틀이 즉시 나타나고 `introDone()`이 바로 true),
카메라 흔들림, 링 히트 펄스와 링 반짝임(idle emissive sin), 속도 표시 상승, CSS 페이드(`motion-reduce:transition-none`)와 라벨 지연 등장.
`app/hooks/prefersReducedMotion.ts`(matchMedia 단순 함수)로 읽어 `createScene(canvas, theme, reducedMotion)` /
`createServeScene({ reducedMotion })`에 넘긴다(생성 시점 값, 실시간 갱신 없음).

**모바일·태블릿 서브 코트** — Tailwind `serve` 화면(`tailwind.config.ts`)과 `useServeCourtEnabled`의 `SERVE_QUERY`는
서로 **같은 조건**(`(hover: none), (pointer: coarse), (pointer: none)`, reduced-motion 무관)이어야 하고, `court` 화면의 여집합이어야 한다
(hover:none+pointer:fine, hover:hover+pointer:coarse 혼합 기기도 serve). 셋 중 하나를 고치면 나머지도 함께 고친다. 2D 캔버스만 쓰고
three는 import하지 않는다 — `ServeCourt`가 게이트 통과 후 idle에 `import("./serveScene")`로만 불러온다.
라켓 당김→놓음이 서브(발사는 손을 뗄 때만), 라켓 탭은 자동 서브(제스처 대체), 이동은 링 `<Link>`·하단 카드로 항상 가능.
스크롤은 라켓 히트 영역에서 시작한 터치만 막는다. 물리/서브 로직은 `physics.ts`(`serveLaunch`·`tickServeGame` 등, 테스트 있음).
