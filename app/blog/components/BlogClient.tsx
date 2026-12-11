"use client";

import { Suspense, useMemo, useState } from "react";
import type { PostMeta } from "@/lib/types/post";
import PostCard from "./PostCard";
import CategoryFilter from "./CategoryFilter";
import TagFilter from "./TagFilter";
import FilterQuerySync from "./FilterQuerySync";
import { track } from "@/app/components/analytics/mixpanel";
import type { PostCategory } from "../lib/category";
import {
  countCategories,
  countTags,
  filterPosts,
  parseFilter,
} from "../lib/tags";

interface BlogClientProps {
  posts: PostMeta[];
}

export default function BlogClient({ posts }: BlogClientProps) {
  // 필터는 URL 쿼리(?category=&tag=)와 맞춘다. 쿼리 읽기는 FilterQuerySync가 맡고,
  // 초기 상태는 항상 "전체"라 /blog 정적 HTML에는 전체 목록이 들어간다.
  const [filter, setFilter] = useState<ReturnType<typeof parseFilter>>(() =>
    parseFilter(null, null)
  );
  const { category, tag } = filter;

  const counts = useMemo(() => countCategories(posts), [posts]);
  const inCategory = useMemo(
    () => filterPosts(posts, { category, tag: null }),
    [posts, category]
  );
  const tagCounts = useMemo(() => countTags(inCategory), [inCategory]);
  const filtered = useMemo(
    () => filterPosts(posts, { category, tag }),
    [posts, category, tag]
  );

  const update = (next: {
    category: PostCategory | "all";
    tag: string | null;
  }) => {
    setFilter(next);
    const params = new URLSearchParams();
    if (next.category !== "all") params.set("category", next.category);
    if (next.tag) params.set("tag", next.tag);
    const qs = params.toString();
    // Next 15는 history.replaceState를 라우터와 동기화한다(스크롤·리렌더 없음).
    window.history.replaceState(
      null,
      "",
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname
    );
  };

  return (
    <>
      <Suspense fallback={null}>
        <FilterQuerySync onChange={setFilter} />
      </Suspense>
      <CategoryFilter
        selectedCategory={category}
        // 카테고리를 바꾸면 태그 목록이 달라지므로 태그는 해제한다.
        onCategoryChange={(c) => update({ category: c, tag: null })}
        counts={counts}
      />
      <TagFilter
        tags={tagCounts}
        selectedTag={tag}
        onTagChange={(t) => update({ category, tag: t })}
      />

      <div className="flex flex-col gap-y-6">
        {filtered.length > 0 ? (
          filtered.map((item) => (
            <PostCard
              key={item.slug}
              href={item.url}
              title={item.title || "제목 없음"}
              postDate={item.date}
              subtitle={item.subtitle}
              category={item.category}
              tags={item.tags || []}
              draft={item.draft}
              onClick={() =>
                track("blog_post_click", {
                  slug: item.url.split("/").pop() ?? item.url,
                  title: item.title || "제목 없음",
                  category: item.category,
                })
              }
            />
          ))
        ) : (
          <div className="py-12 text-center text-stone-500 dark:text-gray-400">
            조건에 맞는 글이 없습니다.
          </div>
        )}
      </div>
    </>
  );
}
