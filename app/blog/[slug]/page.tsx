import { format, parseISO } from "date-fns";
import Link from "next/link";
import { getAllPostsMeta, getPostBySlug } from "@/lib/posts";
import { notFound } from "next/navigation";
import MarkdownRenderer from "./components/MarkdownRenderer";
import PostCard from "../components/PostCard";
import type { Post, PostMeta } from "@/lib/types/post";
import { extractToc } from "../lib/toc";
import TableOfContents from "./components/TableOfContents";

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getAllPostsMeta();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getPostBySlug(slug);

  if (!content) return { title: "Post Not Found" };

  return { title: content.title };
}

function getRecentPosts(
  currentPost: Post,
  allPosts: PostMeta[],
  limit: number = 3
): PostMeta[] {
  return allPosts
    .filter((post) => post.slug !== currentPost.slug)
    .slice(0, limit);
}

export default async function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const postContent = await getPostBySlug(slug);

  if (!postContent) notFound();

  // 최신 글 가져오기
  const allPosts = await getAllPostsMeta();
  const recentPosts = getRecentPosts(postContent, allPosts, 3);

  const category = postContent.category;
  const toc = extractToc(postContent.content);

  // 목록은 날짜 내림차순: 이전 글 = 더 오래된 글, 다음 글 = 더 새로운 글
  const idx = allPosts.findIndex((p) => p.slug === postContent.slug);
  const prevPost = idx >= 0 ? allPosts[idx + 1] : undefined;
  const nextPost = idx > 0 ? allPosts[idx - 1] : undefined;

  const categoryConfig = {
    posts: {
      label: "블로그",
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    },
    notes: {
      label: "노트",
      color:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    },
  };

  return (
    <main className="min-h-screen bg-stone-100 text-stone-700 dark:bg-gray-900 dark:text-white">
      <div className="container mx-auto px-6 py-12 pt-16">
        <article className="relative mx-auto max-w-3xl py-8">
          {toc.length >= 2 && (
            <aside className="absolute left-full top-0 ml-6 hidden h-full w-52 xl:block">
              <div className="sticky top-24 pt-8">
                <TableOfContents items={toc} />
              </div>
            </aside>
          )}
          {/* 뒤로가기 버튼 */}
          <div className="mb-6">
            <Link
              href="/blog"
              className="inline-flex items-center text-sm text-stone-600 transition-colors hover:text-stone-800 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ← 목록으로
            </Link>
          </div>

          {/* 헤더 */}
          <header className="mb-8 text-center">
            <div className="mb-4 flex items-center justify-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${categoryConfig[category].color}`}
              >
                {categoryConfig[category].label}
              </span>
              {postContent.draft && (
                <span className="rounded-full bg-stone-300 px-3 py-1 text-sm font-medium text-stone-700 dark:bg-gray-600 dark:text-gray-200">
                  초안
                </span>
              )}
              <time className="text-sm text-stone-600 dark:text-gray-400">
                {format(parseISO(postContent.date), "LLLL d, yyyy")}
              </time>
            </div>

            <h1 className="mb-3 text-3xl font-bold">{postContent.title}</h1>

            {postContent.subtitle && (
              <p className="mx-auto max-w-2xl text-lg text-stone-600 dark:text-gray-400">
                {postContent.subtitle}
              </p>
            )}

            {/* 태그 */}
            {postContent.tags && postContent.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {postContent.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-stone-200 px-3 py-1 text-sm text-stone-700 dark:bg-gray-700 dark:text-gray-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* 본문 */}
          <MarkdownRenderer content={postContent.content} />

          {(prevPost || nextPost) && (
            <nav
              aria-label="이전/다음 글"
              className="mt-12 grid gap-4 border-t border-stone-300 pt-8 dark:border-gray-700 sm:grid-cols-2"
            >
              {prevPost ? (
                <Link
                  href={prevPost.url}
                  className="rounded-lg border border-stone-300/60 p-4 transition-colors hover:bg-stone-200/60 dark:border-gray-700 dark:hover:bg-gray-800"
                >
                  <span className="text-xs text-stone-500 dark:text-gray-400">
                    ← 이전 글
                  </span>
                  <span className="mt-1 block font-semibold">
                    {prevPost.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {nextPost && (
                <Link
                  href={nextPost.url}
                  className="rounded-lg border border-stone-300/60 p-4 text-right transition-colors hover:bg-stone-200/60 dark:border-gray-700 dark:hover:bg-gray-800 sm:col-start-2"
                >
                  <span className="text-xs text-stone-500 dark:text-gray-400">
                    다음 글 →
                  </span>
                  <span className="mt-1 block font-semibold">
                    {nextPost.title}
                  </span>
                </Link>
              )}
            </nav>
          )}
        </article>

        {/* 최신 글 */}
        {recentPosts.length > 0 && (
          <section className="mx-auto mt-16 max-w-3xl">
            <h2 className="mb-6 text-2xl font-bold text-stone-800 dark:text-gray-200">
              다른 포스트
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recentPosts.map((post) => (
                <PostCard
                  key={post.slug}
                  href={post.url}
                  title={post.title}
                  postDate={post.date}
                  subtitle={post.subtitle}
                  category={post.category}
                  tags={post.tags}
                  draft={post.draft}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
