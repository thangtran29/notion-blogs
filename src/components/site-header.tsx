import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { SearchTrigger } from './search-trigger';

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="space-y-2">
        <Link href="/" className="block">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
            Anbab
          </h1>
        </Link>
        <p className="text-zinc-600 dark:text-zinc-400">
          Nghiên cứu kiến thức
        </p>
      </div>
      <div className="flex items-center gap-3">
        <SearchTrigger />
        <ThemeToggle />
      </div>
    </header>
  );
}
