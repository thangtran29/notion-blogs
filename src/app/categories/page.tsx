import Link from 'next/link';
import { listCategories } from '@/lib/notion-content';
import { SiteHeader } from '@/components/site-header';

export default async function CategoriesPage() {
  const categories = await listCategories();

  return (
    <div className="min-h-screen bg-white font-sans text-black dark:bg-black dark:text-white">
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 py-16 px-6">
        <SiteHeader />
        
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Categories
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            Browse posts by category
          </p>
        </div>

        <section>
          {categories.length === 0 ? (
            <p className="text-zinc-600 dark:text-zinc-400">
              No categories available yet.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="group block rounded-lg border border-zinc-300 bg-white p-6 transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                >
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between">
                      <h2 className="text-xl font-semibold text-zinc-900 group-hover:text-zinc-700 dark:text-zinc-50 dark:group-hover:text-zinc-200">
                        {category.name}
                      </h2>
                      {category.postCount !== undefined && (
                        <span className="text-sm text-zinc-500 dark:text-zinc-400">
                          {category.postCount} {category.postCount === 1 ? 'post' : 'posts'}
                        </span>
                      )}
                    </div>
                    {category.description && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        {category.description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
