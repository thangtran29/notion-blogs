import Link from "next/link";

interface CategorySectionProps {
  categories: {
    id: string;
    name: string;
    slug: string;
    postCount?: number;
  }[];
}

export function CategorySection({ categories }: CategorySectionProps) {
  if (!categories.length) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Chuyên mục
        </h2>
        <Link
          href="/categories"
          className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          Xem tất cả →
        </Link>
      </div>
      <div className="flex flex-wrap gap-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            {category.name}
            {category.postCount !== undefined && category.postCount > 0 && (
              <span className="ml-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                ({category.postCount})
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
