import type { SearchablePost } from './content-types';

// Module-level cache for search index
let searchIndex: SearchIndex | null = null;
let postsMap: Map<string, SearchablePost> = new Map();
let isLoading = false;
let loadPromise: Promise<void> | null = null;

interface SearchIndex {
  add: (id: string, content: string) => void;
  search: (query: string, limit?: number) => string[];
}

/** Initialize the search index with FlexSearch */
async function createIndex(): Promise<SearchIndex> {
  const FlexSearch = await import('flexsearch');
  
  // Create index with forward tokenization for partial matching
  const index = new FlexSearch.Index({
    tokenize: 'forward',
    resolution: 9,
  });

  return {
    add: (id: string, content: string) => {
      index.add(id, content);
    },
    search: (query: string, limit = 10): string[] => {
      return index.search(query, limit) as string[];
    },
  };
}

/** Fetch posts from API and build search index */
export async function loadSearchIndex(): Promise<void> {
  // Return cached index if already loaded
  if (searchIndex && postsMap.size > 0) {
    return;
  }

  // If already loading, wait for that to complete
  if (isLoading && loadPromise) {
    return loadPromise;
  }

  isLoading = true;
  loadPromise = (async () => {
    try {
      // Fetch posts from API
      const response = await fetch('/api/search');
      if (!response.ok) {
        throw new Error('Failed to fetch search data');
      }

      const data = await response.json() as { posts: SearchablePost[] };

      // Create index
      searchIndex = await createIndex();
      postsMap = new Map();

      // Index all posts
      for (const post of data.posts) {
        postsMap.set(post.id, post);
        searchIndex.add(post.id, post.title);
      }
    } finally {
      isLoading = false;
      loadPromise = null;
    }
  })();

  return loadPromise;
}

/** Search posts by title */
export function searchPosts(query: string): SearchablePost[] {
  if (!searchIndex || !query.trim()) {
    return [];
  }

  // Limit query length
  const trimmedQuery = query.slice(0, 100).trim();
  if (!trimmedQuery) {
    return [];
  }

  const ids = searchIndex.search(trimmedQuery, 10);
  
  return ids
    .map((id) => postsMap.get(id))
    .filter((post): post is SearchablePost => post !== undefined);
}

/** Check if search index is loaded */
export function isSearchIndexLoaded(): boolean {
  return searchIndex !== null && postsMap.size > 0;
}

/** Check if search index is currently loading */
export function isSearchIndexLoading(): boolean {
  return isLoading;
}

/** Get total number of indexed posts */
export function getIndexedPostCount(): number {
  return postsMap.size;
}
