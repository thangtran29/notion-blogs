import type { CreatePageParameters, PageObjectResponse, BlockObjectRequest, UpdatePageParameters } from '@notionhq/client/build/src/api-endpoints';
import { markdownToBlocks as martianMarkdownToBlocks } from '@tryfabric/martian';
import { notionClient, BLOG_DATABASE_ID, BLOG_CATEGORIES_DATABASE_ID } from './notion-client';
import { blocksToMarkdown } from './notion-blocks-to-markdown';

if (!BLOG_DATABASE_ID) {
  throw new Error('BLOG_DATABASE_ID environment variable is required');
}

// Cache for categories data source ID
let cachedCategoriesDataSourceId: string | null = null;

async function getCategoriesDataSourceId(): Promise<string> {
  if (cachedCategoriesDataSourceId) return cachedCategoriesDataSourceId;
  if (!BLOG_CATEGORIES_DATABASE_ID) throw new Error('BLOG_CATEGORIES_DATABASE_ID not configured');

  const database = await notionClient.databases.retrieve({ database_id: BLOG_CATEGORIES_DATABASE_ID });
  const dataSources = (database as { data_sources?: Array<{ id: string }> }).data_sources;
  if (!dataSources?.length) throw new Error('No data sources in categories database');

  cachedCategoriesDataSourceId = dataSources[0].id;
  return cachedCategoriesDataSourceId;
}

/** Find category ID by name (case-insensitive match) */
export async function findCategoryByName(name: string): Promise<string | null> {
  if (!BLOG_CATEGORIES_DATABASE_ID) return null;

  const dataSourceId = await getCategoriesDataSourceId();
  const response = await notionClient.dataSources.query({
    data_source_id: dataSourceId,
    page_size: 100,
  });

  const normalizedName = name.toLowerCase().trim();

  for (const result of response.results) {
    if (result.object !== 'page') continue;
    const page = result as PageObjectResponse;
    const nameProp = page.properties['Name'];
    if (nameProp?.type === 'title' && nameProp.title.length > 0) {
      const categoryName = nameProp.title.map((t) => t.plain_text).join('').toLowerCase().trim();
      if (categoryName === normalizedName) {
        return page.id;
      }
    }
  }
  return null;
}

/** Convert markdown to Notion blocks using martian library */
function markdownToBlocks(markdown: string): BlockObjectRequest[] {
  return martianMarkdownToBlocks(markdown) as BlockObjectRequest[];
}

export interface CreateDraftPostInput {
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  categoryId: string;
  contentMarkdown: string;
}

export async function createDraftPostFromIdea(input: CreateDraftPostInput): Promise<string> {
  const { title, slug, excerpt, tags, categoryId, contentMarkdown } = input;

  const pageParams: CreatePageParameters = {
    parent: { database_id: BLOG_DATABASE_ID! },
    properties: {
      Title: {
        title: [{ type: 'text', text: { content: title } }],
      },
      Slug: {
        rich_text: [{ type: 'text', text: { content: slug } }],
      },
      Status: {
        select: { name: 'Draft' },
      },
      Excerpt: {
        rich_text: [{ type: 'text', text: { content: excerpt } }],
      },
      Tags: {
        multi_select: tags.map((tag) => ({ name: tag })),
      },
      Categories: {
        relation: [{ id: categoryId }],
      },
    },
    children: markdownToBlocks(contentMarkdown),
  };

  const page = await notionClient.pages.create(pageParams);
  return page.id;
}

export interface PostRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  status: string;
  contentMarkdown: string;
}

/** Get a post by ID with its content as markdown */
export async function getPostById(postId: string): Promise<PostRecord | null> {
  try {
    const page = await notionClient.pages.retrieve({ page_id: postId }) as PageObjectResponse;

    const props = page.properties;
    const titleProp = props['Title'] as { title?: Array<{ plain_text: string }> } | undefined;
    const slugProp = props['Slug'] as { rich_text?: Array<{ plain_text: string }> } | undefined;
    const excerptProp = props['Excerpt'] as { rich_text?: Array<{ plain_text: string }> } | undefined;
    const tagsProp = props['Tags'] as { multi_select?: Array<{ name: string }> } | undefined;
    const statusProp = props['Status'] as { select?: { name: string } } | undefined;

    const title = titleProp?.title?.[0]?.plain_text ?? '';
    if (!title) return null;

    // Get blocks and convert to markdown
    const blocksResponse = await notionClient.blocks.children.list({
      block_id: postId,
      page_size: 100,
    });

    const contentMarkdown = blocksToMarkdown(blocksResponse.results as import('@notionhq/client/build/src/api-endpoints').BlockObjectResponse[]);

    return {
      id: page.id,
      title,
      slug: slugProp?.rich_text?.[0]?.plain_text ?? '',
      excerpt: excerptProp?.rich_text?.[0]?.plain_text ?? '',
      tags: tagsProp?.multi_select?.map((t) => t.name) ?? [],
      status: statusProp?.select?.name ?? 'Draft',
      contentMarkdown,
    };
  } catch {
    return null;
  }
}

export interface UpdatePostInput {
  title?: string;
  excerpt?: string;
  tags?: string[];
  contentMarkdown?: string;
  status?: string;
}

/** Update a post's properties and content */
export async function updatePost(postId: string, input: UpdatePostInput): Promise<void> {
  const { title, excerpt, tags, contentMarkdown, status } = input;

  // Update page properties
  const properties: UpdatePageParameters['properties'] = {};

  if (title) {
    properties['Title'] = {
      title: [{ type: 'text', text: { content: title } }],
    };
  }

  if (excerpt) {
    properties['Excerpt'] = {
      rich_text: [{ type: 'text', text: { content: excerpt } }],
    };
  }

  if (tags) {
    properties['Tags'] = {
      multi_select: tags.map((tag) => ({ name: tag })),
    };
  }

  if (status) {
    properties['Status'] = {
      select: { name: status },
    };
  }

  // Update properties if any
  if (Object.keys(properties).length > 0) {
    await notionClient.pages.update({
      page_id: postId,
      properties,
    });
  }

  // Update content if provided
  if (contentMarkdown) {
    // First, delete all existing blocks
    const existingBlocks = await notionClient.blocks.children.list({
      block_id: postId,
      page_size: 100,
    });

    for (const block of existingBlocks.results) {
      await notionClient.blocks.delete({ block_id: block.id });
    }

    // Then add new blocks
    const newBlocks = markdownToBlocks(contentMarkdown);
    if (newBlocks.length > 0) {
      await notionClient.blocks.children.append({
        block_id: postId,
        children: newBlocks,
      });
    }
  }
}
