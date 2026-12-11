"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { parseFilter } from "../lib/tags";

/**
 * URL 쿼리(?category=&tag=)가 바뀔 때마다 필터 상태로 넘긴다. 아무것도 그리지 않는다.
 * useSearchParams는 정적 렌더에서 가장 가까운 Suspense까지 클라이언트 렌더로 빠지므로,
 * 이 컴포넌트만 Suspense로 감싸 목록은 /blog 정적 HTML에 남긴다.
 * 헤더의 "Blog" 링크처럼 같은 페이지로 이동하면 리마운트도 popstate도 없지만 searchParams는 바뀐다.
 */
export default function FilterQuerySync({
  onChange,
}: {
  onChange: (filter: ReturnType<typeof parseFilter>) => void;
}) {
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const tag = searchParams.get("tag");

  useEffect(() => {
    onChange(parseFilter(category, tag));
  }, [category, tag, onChange]);

  return null;
}
