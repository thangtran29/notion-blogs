import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints';
import { BLOG_DATABASE_ID, BLOG_CATEGORIES_DATABASE_ID, notionClient } from './notion-client';
import type { Post, Tag, Category } from './content-types';
import { mapPostFromPage } from './notion-mappers';

interface DatabaseQueryResult {
  results: Array<{
    object: string;
  }>;
}

// Cache for data source ID to avoid repeated database retrievals
let cachedDataSourceId: string | null = null;

// Get the data source ID from the database
async function getDataSourceId(): Promise<string> {
  if (cachedDataSourceId) {
    return cachedDataSourceId;
  }

  const database = await notionClient.databases.retrieve({
    database_id: BLOG_DATABASE_ID!,
  });

  // Type assertion for data_sources which exists at runtime but not in type definitions
  const dataSources = (database as { data_sources?: Array<{ id: string; name: string }> }).data_sources;

  if (!dataSources || dataSources.length === 0) {
    throw new Error('No data sources found in database');
  }

  cachedDataSourceId = dataSources[0].id;
  return cachedDataSourceId;
}

// Query the database using data source ID
async function queryDatabase(args: {
  page_size?: number;
}): Promise<DatabaseQueryResult> {
  const dataSourceId = await getDataSourceId();

  const response = (await notionClient.dataSources.query({
    data_source_id: dataSourceId,
    page_size: args.page_size || 100,
  })) as DatabaseQueryResult;

  return response;
}

interface ListPostsOptions {
  categorySlug?: string;
  tagSlug?: string;
}

function isFullPage(result: DatabaseQueryResult['results'][number]): result is PageObjectResponse {
  return result.object === 'page';
}

export async function listPublishedPosts(options: ListPostsOptions = {}): Promise<Post[]> {
  const response = await queryDatabase({
    page_size: 100,
  });

  const pages = response.results.filter(isFullPage);

  const posts: Post[] = [];

  for (const page of pages) {
    const post = mapPostFromPage(page);
    
    if (!post) {
      continue;
    }


    // Filter by status
    if (post.status !== 'Published') {
      continue;
    }

    // Filter by tag if specified
    if (options.tagSlug) {
      const hasTag = post.tags.some((tag) => tag.slug === options.tagSlug);
      if (!hasTag) continue;
    }

    // Category-based filtering can be added later once category resolution is wired.

    posts.push(post);
  }

  // Sort by published date descending
  posts.sort((a, b) => {
    if (!a.publishedDate) return 1;
    if (!b.publishedDate) return -1;
    return b.publishedDate.getTime() - a.publishedDate.getTime();
  });

  return posts;
}

export async function listTags(): Promise<Tag[]> {
  const posts = await listPublishedPosts();
  
  const tagMap = new Map<string, Tag>();
  
  posts.forEach((post) => {
    post.tags.forEach((tag) => {
      if (!tagMap.has(tag.slug)) {
        tagMap.set(tag.slug, tag);
      }
    });
  });
  
  return Array.from(tagMap.values()).sort((a, b) => 
    a.name.localeCompare(b.name)
  );
}

// Cache for categories data source ID
let cachedCategoriesDataSourceId: string | null = null;

async function getCategoriesDataSourceId(): Promise<string> {
  if (cachedCategoriesDataSourceId) {
    return cachedCategoriesDataSourceId;
  }

  if (!BLOG_CATEGORIES_DATABASE_ID) {
    throw new Error('BLOG_CATEGORIES_DATABASE_ID is not configured');
  }

  const database = await notionClient.databases.retrieve({
    database_id: BLOG_CATEGORIES_DATABASE_ID,
  });

  const dataSources = (database as { data_sources?: Array<{ id: string; name: string }> }).data_sources;

  if (!dataSources || dataSources.length === 0) {
    throw new Error('No data sources found in categories database');
  }

  cachedCategoriesDataSourceId = dataSources[0].id;
  return cachedCategoriesDataSourceId;
}

export async function listCategories(): Promise<Category[]> {
  if (!BLOG_CATEGORIES_DATABASE_ID) {
    return [];
  }

  try {
    const dataSourceId = await getCategoriesDataSourceId();

    const response = (await (notionClient as any).dataSources.query({
      data_source_id: dataSourceId,
      page_size: 100,
    })) as DatabaseQueryResult;

    const categories: Category[] = [];

    for (const result of response.results) {
      if (result.object !== 'page') continue;

      const page = result as PageObjectResponse;
      const properties = page.properties;

      const nameProp = properties['Name'];
      const slugProp = properties['Slug'];
      const descriptionProp = properties['Description'];

      if (!nameProp || nameProp.type !== 'title' || nameProp.title.length === 0) {
        continue;
      }

      if (!slugProp || slugProp.type !== 'rich_text' || slugProp.rich_text.length === 0) {
        continue;
      }

      const name = nameProp.title.map((t) => t.plain_text).join('');
      const slug = slugProp.rich_text.map((t) => t.plain_text).join('');
      const description =
        descriptionProp && descriptionProp.type === 'rich_text'
          ? descriptionProp.rich_text.map((t) => t.plain_text).join('')
          : undefined;

      categories.push({
        id: page.id,
        name,
        slug,
        description,
      });
    }

    // Get all published posts to calculate post counts
    const posts = await listPublishedPosts();
    
    // Add post count to each category
    const categoriesWithCount = categories.map((category) => ({
      ...category,
      postCount: posts.filter((post) => post.category?.slug === category.slug).length,
    }));

    return categoriesWithCount.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error('Failed to list categories:', error);
    return [];
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await listCategories();
  return categories.find((cat) => cat.slug === slug) || null;
}

/** Fetch blocks with children (for tables, toggles, etc.) */
async function fetchBlocksWithChildren(blockId: string): Promise<unknown[]> {
  const blocks = await notionClient.blocks.children.list({
    block_id: blockId,
    page_size: 100,
  });

  const results: unknown[] = [];

  for (const block of blocks.results) {
    const blockWithChildren = block as { has_children?: boolean; id: string; type: string };
    
    // If block has children (like table, toggle, column_list), fetch them
    if (blockWithChildren.has_children && blockWithChildren.type === 'table') {
      const children = await notionClient.blocks.children.list({
        block_id: blockWithChildren.id,
        page_size: 100,
      });
      results.push({
        ...block,
        children: children.results,
      });
    } else {
      results.push(block);
    }
  }

  return results;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const response = await queryDatabase({
    page_size: 100,
  });

  const pages = response.results.filter(isFullPage);

  for (const page of pages) {
    const post = mapPostFromPage(page);
    if (!post) continue;
    if (post.status !== 'Published') continue;
    if (post.slug === slug) {
      // Fetch the full page content (blocks) with children
      const blocks = await fetchBlocksWithChildren(page.id);
      
      // Attach blocks to the post
      return {
        ...post,
        content: blocks,
      };
    }
  }

  return null;
}
