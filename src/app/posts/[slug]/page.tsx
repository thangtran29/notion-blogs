import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/notion-content";
import NotionRenderer from "@/components/notion-renderer";
import { SiteHeader } from "@/components/site-header";

interface PostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function formatDate(value: Date | null): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(value);
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const published = formatDate(post.publishedDate);

  return (
    <main className="min-h-screen font-sans text-black dark:bg-black dark:text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 py-16 px-6">
        <SiteHeader />

        <article className="space-y-8">
          <header className="space-y-2">
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {post.title}
            </h2>
            {published && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{published}</p>
            )}
            {post.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag.slug}
                    className="rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            )}
          </header>

          <section className="prose prose-zinc max-w-none dark:prose-invert">
            {post.excerpt && (
              <p className="text-lg font-medium text-zinc-600 dark:text-zinc-400">
                {post.excerpt}
              </p>
            )}
            <div className="mt-8">
              <NotionRenderer blocks={post.content} />
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
