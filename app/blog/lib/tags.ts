import type { PostCategory } from "./category.ts";
import { isPostCategory } from "./category.ts";

interface Filterable {
  category: PostCategory;
  tags: string[];
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface BlogFilter {
  category: PostCategory | "all";
  tag: string | null;
}

/** 태그별 글 수. 많은 순, 같으면 이름순. 한 글 안의 중복 태그는 한 번만 센다. */
export function countTags(posts: { tags: string[] }[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of new Set(post.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort(
      (a, b) =>
        b.count - a.count || (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0)
    );
}

/** 카테고리별 글 수(전체 포함). */
export function countCategories(
  posts: { category: PostCategory }[]
): Record<PostCategory | "all", number> {
  const result: Record<string, number> = { all: posts.length };
  for (const post of posts) {
    result[post.category] = (result[post.category] ?? 0) + 1;
  }
  return result as Record<PostCategory | "all", number>;
}

/** 쿼리 값을 필터로 바꾼다. 알 수 없는 category는 all, 비어 있는 tag는 null. */
export function parseFilter(
  category: string | null | undefined,
  tag: string | null | undefined
): BlogFilter {
  return {
    category: isPostCategory(category) ? category : "all",
    tag: tag ? tag : null,
  };
}

export function filterPosts<T extends Filterable>(
  posts: T[],
  filter: BlogFilter
): T[] {
  return posts.filter(
    (p) =>
      (filter.category === "all" || p.category === filter.category) &&
      (filter.tag === null || p.tags.includes(filter.tag))
  );
}
