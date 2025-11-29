import Link from 'next/link';
import { notFound } from 'next/navigation';
import { listPublishedPosts } from '@/lib/notion-content';
import { SiteHeader } from '@/components/site-header';

interface TagPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function formatDate(value: Date | null): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(value);
}

export default async function TagPage({ params }: TagPageProps) {
  const { slug } = await params;
  
  // Fetch posts filtered by tag
  const posts = await listPublishedPosts({ tagSlug: slug });

  if (posts.length === 0) {
    notFound();
  }

  // Get the tag name from the first post
  const tag = posts[0].tags.find((t) => t.slug === slug);
  const tagName = tag?.name || slug;

  return (
    <div className="min-h-screen bg-white font-sans text-black dark:bg-black dark:text-white">
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 py-16 px-6">
        <SiteHeader />
        
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Posts tagged with &quot;{tagName}&quot;
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {posts.length} {posts.length === 1 ? 'post' : 'posts'}
          </p>
        </div>

        <section className="space-y-8">
          {posts.map((post) => {
            const published = formatDate(post.publishedDate);
            return (
              <article key={post.id} className="space-y-2">
                <Link
                  href={`/posts/${post.slug}`}
                  className="group block space-y-2"
                >
                  <h2 className="text-xl font-semibold text-zinc-900 group-hover:text-zinc-600 dark:text-zinc-50 dark:group-hover:text-zinc-300">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="text-zinc-600 dark:text-zinc-400">
                      {post.excerpt}
                    </p>
                  )}
                  {published && (
                    <p className="text-sm text-zinc-500 dark:text-zinc-500">
                      {published}
                    </p>
                  )}
                </Link>
                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((t) => (
                      <Link
                        key={t.slug}
                        href={`/tags/${t.slug}`}
                        className={`rounded-full border px-3 py-1 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                          t.slug === slug
                            ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-black'
                            : 'border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400'
                        }`}
                      >
                        #{t.name}
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
