// 블로그 카테고리의 단일 출처. 로더 검증·필터·배지가 모두 여기서 읽는다. React import 금지.

export const CATEGORIES = [
  {
    key: "개발",
    label: "개발",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  },
  {
    key: "회고",
    label: "회고",
    color:
      "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
  },
  {
    key: "노트",
    label: "노트",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
] as const;

export type PostCategory = (typeof CATEGORIES)[number]["key"];

export const CATEGORY_KEYS: readonly PostCategory[] = CATEGORIES.map(
  (c) => c.key
);

export function isPostCategory(value: unknown): value is PostCategory {
  return (
    typeof value === "string" &&
    (CATEGORY_KEYS as readonly string[]).includes(value)
  );
}

export function getCategoryConfig(category: PostCategory) {
  return CATEGORIES.find((c) => c.key === category)!;
}

/** frontmatter의 category 값을 검증한다. 없거나 알 수 없는 값이면 파일명과 허용값을 담아 throw. */
export function parseCategory(value: unknown, file: string): PostCategory {
  if (isPostCategory(value)) return value;
  throw new Error(
    `[blog] ${file}: category는 ${CATEGORY_KEYS.join(" | ")} 중 하나여야 합니다 (현재: ${
      value === undefined ? "없음" : String(value)
    })`
  );
}
