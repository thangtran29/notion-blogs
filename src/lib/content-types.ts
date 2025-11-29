export type PostStatus = 'Draft' | 'Published';

export interface Tag {
  name: string;
  slug: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  postCount?: number;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  status: PostStatus;
  category: Category | null;
  tags: Tag[];
  publishedDate: Date | null;
  excerpt?: string;
  coverImageUrl?: string | null;
  thumbnailUrl?: string | null;
  // Content representation is intentionally generic so the rendering
  // layer can decide on blocks/markdown/HTML.
  content: unknown;
}

/** Minimal post data for search indexing */
export interface SearchablePost {
  id: string;
  title: string;
  slug: string;
}
