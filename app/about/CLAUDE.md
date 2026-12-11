# /about 페이지 — 인터랙티브 효과 아키텍처

화면 문구·지표를 바꿀 때는 `content/CLAUDE.md`의 About 데이터 규칙을 따른다.

효과 컴포넌트는 `app/about/components/effects/`에 모여 있다
(TiltCard, ParticleField, ScrambleText, MagneticButton, CountUp, HoverTag).
기능 컴포넌트(`ProjectDetailOverlay`, `MetricsBand`, `Sidebar` 등)가 이들을 조합한다.

**성능 게이트 (필수)** — 3D 틸트·Canvas 파티클·자석 버튼·스크램블 등 화려한 효과는
반드시 `app/hooks/useInteractiveEnabled.ts` 뒤에 둔다. 이 훅은 다음일 때만 `true`:
- `(hover: hover) and (pointer: fine)` 매치 (데스크톱 마우스, 터치 아님), **그리고**
- `prefers-reduced-motion: reduce` 미매치

`false`면 모션 없는 **정적 폴백**을 렌더한다. SSR-safe(마운트 전 false)라 모바일/터치/reduced-motion
사용자는 자동으로 가볍고 방해 없는 화면을 본다. `ParticleField.tsx`가 이 계약의 레퍼런스 구현이다
(게이트 + DPR 캡 + rAF 최적화 + 정적 폴백 모두 포함).

**Canvas 규칙** — `<canvas>` 기반 효과는 `devicePixelRatio`를 **1.5로 캡**하고,
탭이 숨겨지면 rAF를 중단한다(배터리/재도색 비용 절감).
(예외: 홈 모바일 `ServeCourt`의 2D 캔버스는 선명도를 위해 의도적으로 **DPR 2로 캡**한다.)

**화면 전환 오버레이** — `clip-path` 원형 리빌 등은 반드시 **뷰포트 고정 레이어(`fixed inset-0`)**에
적용한다. 스크롤/트랜스폼된 조상 안에 두면 `clip-path` 좌표계가 클릭 좌표(`clientX/Y`)와
어긋난다(개발 중 실제 버그였음). 스크롤 컨테이너/패널은 그 고정 레이어 **안쪽**에 둔다.
스크롤되는 모달은 `items-center` 대신 **`items-start` + `my-auto`**를 써서 긴 내용 상단 잘림을 막는다.

**clip-path 애니메이션 vs GPU 합성** — 위 좌표계 문제와는 별개로, `clip-path`를 **애니메이션**시키면
`getBoundingClientRect`/`getComputedStyle` 값(원 중심·박스·transform)이 전부 정확해도 실제 크롬이
그리는 화면은 어긋나는 합성(compositing) 버그가 날 수 있다(`ProjectDetailOverlay`에서 실제로 겪음,
값 검증으로는 못 잡고 실제 렌더 프레임을 봐야만 드러남). 대응: 원형 리빌은 `clip-path` 대신
**원형 `<div>`의 `transform: scale`**로 구현한다. `backdrop-blur`(`backdrop-filter`)는 절대 그
움직이는(scale 적용된) 요소와 같은 레이어에 두지 말고, transform 없는 **별도의 정적 레이어**로
분리한다 — 같이 얹으면 동일한 합성 버그가 재현된다.

**AnimatePresence 오버레이 재사용** — 같은 오버레이를 다른 데이터로 다시 열 수 있는 경우(예: 상세
오버레이를 닫는 도중 다른 항목을 클릭), `AnimatePresence`의 직계 자식에 **매번 바뀌는 `key`**(증가하는
id 등)를 반드시 준다. key가 없으면 framer-motion이 같은 엘리먼트로 취급해 `initial`을 재적용하지
않아, 닫히던 이전 원점·이전 콘텐츠가 새로 연 상태에 그대로 남는다(빠르게 재오픈할 때만 드러나는
버그라 "새로 열고 한 번만 클릭"하는 테스트로는 재현되지 않는다). 또한 `mode="wait"`로 닫힘→열림을
순차화하고, exit 트랜지션에 `pointerEvents: "none"`을 넣어 닫히는 배경이 재오픈 클릭을 가로채지
않게 한다.

**stacking context와 포털** — `app/about/layout.tsx`의 루트에 `isolate`가 걸려 있어 새로운 stacking
context를 만든다. 이 안에서는 아무리 높은 `z-*`를 줘도 레이아웃 **밖**의 헤더 등과 비교하면 실제
페인트 순서가 어긋날 수 있다(`z-[60]`인데 헤더의 `z-10`보다 아래로 그려짐). 페이지 전체를 덮어야 하는
오버레이는 `createPortal`로 `document.body`에 직접 마운트해 이 stacking context를 벗어난다.
