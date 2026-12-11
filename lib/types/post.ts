import type { PostCategory } from "@/app/blog/lib/category";

export type { PostCategory };

/** 목록/카드 렌더에 필요한 메타데이터. 본문 마크다운을 포함하지 않는다. */
export interface PostMeta {
  title: string;
  subtitle?: string;
  /** ISO 날짜 문자열(YYYY-MM-DD) */
  date: string;
  tags: string[];
  category: PostCategory;
  draft: boolean;
  url: string;
  slug: string;
}

/** 상세 페이지용. 메타데이터 + 본문 마크다운. */
export interface Post extends PostMeta {
  content: string;
}
