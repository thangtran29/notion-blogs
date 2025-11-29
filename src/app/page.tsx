import { listPublishedPosts, listCategories } from "@/lib/notion-content";
import { SiteHeader } from "@/components/site-header";
import { HomeIntro } from "@/components/home-intro";
import { CategorySection } from "@/components/category-section";
import { PostList } from "@/components/post-list";
import { SiteFooter } from "@/components/site-footer";

export default async function Home() {
  const posts = await listPublishedPosts();
  const categories = await listCategories();

  return (
    <main className="min-h-screen font-sans text-black dark:text-white">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="space-y-4">
          <SiteHeader />
        </header>
        <HomeIntro />

        <CategorySection categories={categories} />

        <PostList posts={posts} />

        <SiteFooter />
      </div>
    </main>
  );
}
