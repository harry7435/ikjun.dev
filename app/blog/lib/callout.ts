export type CalloutType = "note" | "tip" | "warning" | "danger";

const ALIASES: Record<string, CalloutType> = {
  note: "note",
  info: "note",
  tip: "tip",
  warning: "warning",
  caution: "warning",
  danger: "danger",
  important: "danger",
};

export const CALLOUT_LABELS: Record<CalloutType, string> = {
  note: "노트",
  tip: "팁",
  warning: "주의",
  danger: "위험",
};

export const CALLOUT_CLASSES: Record<CalloutType, string> = {
  note: "border-blue-300 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-100",
  tip: "border-green-300 bg-green-50 text-green-900 dark:border-green-800 dark:bg-green-900/20 dark:text-green-100",
  warning:
    "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-100",
  danger:
    "border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-900/20 dark:text-red-100",
};

export function normalizeCalloutType(raw: string): CalloutType {
  return ALIASES[raw.toLowerCase()] ?? "note";
}

export interface CalloutMarker {
  type: CalloutType;
  title: string;
  /** 마커 줄을 제거한 나머지 텍스트 */
  rest: string;
}

/** `[!note] 제목\n본문` 형태의 첫 텍스트를 파싱한다. 마커가 아니면 null. */
export function parseCalloutMarker(text: string): CalloutMarker | null {
  const m = /^\[!([A-Za-z]+)\][+-]?[ \t]*([^\n]*)\n?/.exec(text);
  if (!m) return null;
  const type = normalizeCalloutType(m[1]);
  return {
    type,
    title: m[2].trim() || CALLOUT_LABELS[type],
    rest: text.slice(m[0].length),
  };
}
