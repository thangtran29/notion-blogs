import { NextResponse } from 'next/server';
import { listPublishedPosts } from '@/lib/notion-content';
import type { SearchablePost } from '@/lib/content-types';

export async function GET() {
  try {
    const posts = await listPublishedPosts();

    const searchablePosts: SearchablePost[] = posts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
    }));

    return NextResponse.json(
      { posts: searchablePosts },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}
