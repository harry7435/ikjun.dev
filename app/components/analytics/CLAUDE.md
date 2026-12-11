# 분석 트래킹

새 트래킹 surface를 추가할 때 `Surface` 유니온이 두 곳에 중복 정의되어 있으니 **둘 다** 수정한다:
`app/components/analytics/TrackedExternalLink.tsx`, `app/components/analytics/mixpanel.ts`.
(개선 여지: `mixpanel.ts`의 `AnalyticsEvent`에서 `Extract<...>`로 파생시켜 단일 소스화.)
