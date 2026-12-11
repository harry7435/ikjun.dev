import { cache } from "react";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { findWikilink } from "@/app/blog/lib/wikilink";
import { findInvalidTag } from "@/app/blog/lib/tags";
import { parseCategory, type PostCategory } from "@/app/blog/lib/category";
import type { Post, PostMeta } from "./types/post";

export const POSTS_DIR = path.join(process.cwd(), "content", "blog");

// /blog/assets/* 는 이미지 라우트가 쓰므로 슬러그로 쓸 수 없다.
const RESERVED_SLUGS = new Set(["assets"]);

/**
 * frontmatter 원문의 `date:` 값에서 앞 10자(YYYY-MM-DD)를 그대로 쓴다.
 * gray-matter(YAML)가 만든 Date 값은 쓰지 않는다: 시간대 없는 시각은 UTC로, 시간대 있는 시각도
 * UTC로 바뀌어서, 어느 시간대로 다시 포맷해도 한쪽 경우에는 하루가 밀린다.
 */
function toIsoDate(frontmatter: string, file: string): string {
  const iso = /^date:[ \t]*["']?(\d{4}-\d{2}-\d{2})/m.exec(frontmatter)?.[1];
  // 2025-02-30은 Date가 3월로 넘기고 2025-13-01은 Invalid Date가 되므로, 둘 다 되돌려 비교해 걸러낸다.
  const parsed = iso ? new Date(`${iso}T00:00:00Z`) : null;
  if (
    iso &&
    parsed &&
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().startsWith(iso)
  ) {
    return iso;
  }
  throw new Error(
    `[blog] ${file}: date가 없거나 올바르지 않습니다 (YYYY-MM-DD)`
  );
}

function parsePostFile(file: string): Post {
  const slug = file.replace(/\.md$/, "").normalize("NFC");
  if (RESERVED_SLUGS.has(slug)) {
    throw new Error(
      `[blog] ${file}: "${slug}"는 예약된 슬러그입니다. 파일명을 바꿔 주세요`
    );
  }

  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  const { data, content } = matter(raw);
  // gray-matter의 `.matter`(원문)는 같은 문자열을 다시 파싱하면 캐시 결과에서 빠지므로 직접 자른다.
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1] ?? "";

  if (typeof data.title !== "string" || !data.title.trim()) {
    throw new Error(`[blog] ${file}: title이 없습니다`);
  }
  const date = toIsoDate(frontmatter, file);

  const category = parseCategory(data.category, file);

  const wikilinkLine = findWikilink(content);
  if (wikilinkLine) {
    throw new Error(
      `[blog] ${file}:${wikilinkLine} 위키링크([[ ]])가 있습니다. Obsidian 설정 > 파일 및 링크 > "위키링크 사용"을 끄고 마크다운 링크로 바꿔 주세요`
    );
  }

  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const invalidTag = findInvalidTag(tags);
  if (invalidTag !== null) {
    throw new Error(
      `[blog] ${file}: 태그 "${invalidTag}"는 Obsidian에서 쓸 수 없습니다. 띄어 쓰려면 공백 대신 밑줄을 쓰고(예: 읽은_글, 화면에는 "읽은 글"로 보임) #과 숫자만으로 된 태그는 피해 주세요`
    );
  }

  return {
    title: data.title.trim(),
    subtitle: typeof data.subtitle === "string" ? data.subtitle : undefined,
    date,
    tags,
    category,
    draft: data.draft === true,
    slug,
    url: `/blog/${slug}`,
    content,
  };
}

/** 공개 대상 글 전체(본문 포함, 날짜 내림차순). 프로덕션에서는 초안을 제외한다. */
const loadPosts = cache((): Post[] => {
  const files = fs
    .readdirSync(POSTS_DIR, { withFileTypes: true })
    .filter(
      (e) =>
        e.isFile() &&
        e.name.endsWith(".md") &&
        !e.name.startsWith("_") &&
        !e.name.startsWith(".")
    )
    .map((e) => e.name);

  const isProd = process.env.NODE_ENV === "production";
  return files
    .map(parsePostFile)
    .filter((p) => !(isProd && p.draft))
    .sort((a, b) =>
      a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)
    );
});

/** 목록/카드 렌더용 메타데이터. 마크다운 렌더링 없이 프론트매터만 쓴다. */
export const getAllPostsMeta = cache(async (): Promise<PostMeta[]> => {
  return loadPosts().map((post) => {
    const meta: PostMeta & { content?: string } = { ...post };
    delete meta.content;
    return meta;
  });
});

/** 상세 페이지용. 슬러그가 일치하는 글 하나. */
export const getPostBySlug = cache(
  async (slug: string): Promise<Post | null> => {
    let decoded = slug;
    try {
      decoded = decodeURIComponent(slug);
    } catch {
      // 잘못된 인코딩은 원본 그대로 비교
    }
    decoded = decoded.normalize("NFC");
    return loadPosts().find((p) => p.slug === decoded) ?? null;
  }
);

export async function getPostsByCategory(
  category: PostCategory
): Promise<PostMeta[]> {
  const all = await getAllPostsMeta();
  return all.filter((p) => p.category === category);
}
