'use client';

import Link from 'next/link';
import { useSearch } from './search-provider';

export function SearchResults() {
  const { results, query, isLoading, isIndexLoaded, selectedIndex, setSelectedIndex, close } = useSearch();

  // Loading state
  if (isLoading) {
    return (
      <div className="px-4 py-8 text-center text-zinc-500">
        <div className="mx-auto mb-2 h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600" />
        <p>Loading search index...</p>
      </div>
    );
  }

  // Initial state (no query)
  if (!query.trim()) {
    return (
      <div className="px-4 py-8 text-center text-zinc-500">
        <p>Type to search posts by title</p>
      </div>
    );
  }

  // No results
  if (isIndexLoaded && results.length === 0) {
    return (
      <div className="px-4 py-8 text-center text-zinc-500">
        <p>No results found for &quot;{query}&quot;</p>
      </div>
    );
  }

  // Results list
  return (
    <ul className="max-h-80 overflow-y-auto py-2">
      {results.map((post, index) => (
        <li key={post.id}>
          <Link
            href={`/posts/${post.slug}`}
            onClick={close}
            onMouseEnter={() => setSelectedIndex(index)}
            className={`block px-4 py-3 transition-colors ${
              index === selectedIndex
                ? 'bg-zinc-100 dark:bg-zinc-800'
                : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
            }`}
          >
            <span className="text-zinc-900 dark:text-zinc-100">{post.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
