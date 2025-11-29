import Image from "next/image";
import Link from "next/link";

interface PostTag {
  slug: string;
  name: string;
}

interface PostItem {
  id: string;
  slug: string;
  title: string;
  publishedDate: Date | null;
  excerpt?: string | null;
  tags: PostTag[];
  thumbnailUrl?: string | null;
}

interface PostListProps {
  posts: PostItem[];
}

function formatDate(value: Date | null): string | null {
  if (!value) return null;
  const y = value.getFullYear();
  const m = String(value.getMonth() + 1).padStart(2, '0');
  const d = String(value.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function PostList({ posts }: PostListProps) {
  if (!posts.length) {
    return <p className="text-zinc-600 dark:text-zinc-400">No posts available yet.</p>;
  }

  return (
    <section>
      <ul className="flex flex-col gap-6">
        {posts.map((post) => {
          const published = formatDate(post.publishedDate);

          return (
            <li
              key={post.id}
              className="border-b border-zinc-200 pb-4 last:border-b-0 dark:border-zinc-800"
            >
              <div className="flex gap-4">
                {post.thumbnailUrl && (
                  <Link href={`/posts/${post.slug}`} className="shrink-0">
                    <Image
                      src={post.thumbnailUrl}
                      alt={post.title}
                      width={160}
                      height={90}
                      className="rounded-lg object-cover"
                    />
                  </Link>
                )}
                <div className="flex-1">
                  <Link
                    href={`/posts/${post.slug}`}
                    className="text-xl font-semibold text-zinc-900 hover:underline dark:text-zinc-50"
                  >
                    {post.title}
                  </Link>
                  {published && (
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{published}</p>
                  )}
                  {post.excerpt && (
                    <p className="mt-2 text-zinc-700 dark:text-zinc-300">{post.excerpt}</p>
                  )}
                  {post.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      {post.tags.map((tag) => (
                        <span
                          key={tag.slug}
                          className="rounded-full border border-zinc-300 px-2 py-0.5 dark:border-zinc-700"
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
