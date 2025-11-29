import { Client } from '@notionhq/client';

const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_IDEAS_DATABASE_ID = process.env.NOTION_IDEAS_DATABASE_ID;

if (!NOTION_TOKEN) {
  throw new Error('NOTION_TOKEN environment variable is required');
}

if (!NOTION_IDEAS_DATABASE_ID) {
  throw new Error('NOTION_IDEAS_DATABASE_ID environment variable is required');
}

const notion = new Client({ auth: NOTION_TOKEN });

export interface IdeaRecord {
  id: string;
  title: string;
  topic: string;
  shortDescription: string;
  status: string | null;
}

export async function createIdea(input: {
  title: string;
  topic: string;
  shortDescription: string;
  status?: string;
}): Promise<IdeaRecord> {
  const statusName = input.status ?? 'New';

  const page = await notion.pages.create({
    parent: { database_id: NOTION_IDEAS_DATABASE_ID! },
    properties: {
      Title: {
        title: [{ type: 'text', text: { content: input.title } }],
      },
      Topic: {
        rich_text: [{ type: 'text', text: { content: input.topic } }],
      },
      'Short Description': {
        rich_text: [{ type: 'text', text: { content: input.shortDescription } }],
      },
      Status: {
        select: { name: statusName },
      },
    },
  });

  return {
    id: page.id,
    title: input.title,
    topic: input.topic,
    shortDescription: input.shortDescription,
    status: statusName,
  };
}

export async function updateIdeaStatus(id: string, status: string): Promise<void> {
  await notion.pages.update({
    page_id: id,
    properties: {
      Status: {
        select: { name: status },
      },
    },
  });
}

// Cache for ideas data source ID
let cachedIdeasDataSourceId: string | null = null;

async function getIdeasDataSourceId(): Promise<string> {
  if (cachedIdeasDataSourceId) return cachedIdeasDataSourceId;

  const database = await notion.databases.retrieve({ database_id: NOTION_IDEAS_DATABASE_ID! });
  const dataSources = (database as { data_sources?: Array<{ id: string }> }).data_sources;
  if (!dataSources?.length) throw new Error('No data sources in ideas database');

  cachedIdeasDataSourceId = dataSources[0].id;
  return cachedIdeasDataSourceId;
}

/** Get all existing ideas for a topic */
export async function getIdeasByTopic(topic: string): Promise<IdeaRecord[]> {
  const dataSourceId = await getIdeasDataSourceId();
  const response = await (notion as unknown as { dataSources: { query: (args: { data_source_id: string; page_size: number }) => Promise<{ results: Array<{ object: string; id: string; properties: Record<string, unknown> }> }> } }).dataSources.query({
    data_source_id: dataSourceId,
    page_size: 100,
  });

  const normalizedTopic = topic.toLowerCase().trim();
  const ideas: IdeaRecord[] = [];

  for (const page of response.results) {
    if (page.object !== 'page') continue;
    const props = page.properties;

    const titleProp = props['Title'] as { title?: Array<{ plain_text: string }> } | undefined;
    const topicProp = props['Topic'] as { rich_text?: Array<{ plain_text: string }> } | undefined;
    const descProp = props['Short Description'] as { rich_text?: Array<{ plain_text: string }> } | undefined;
    const statusProp = props['Status'] as { select?: { name: string } } | undefined;

    const title = titleProp?.title?.[0]?.plain_text ?? '';
    const pageTopic = topicProp?.rich_text?.[0]?.plain_text ?? '';

    // Filter by topic (case-insensitive)
    if (!title || pageTopic.toLowerCase().trim() !== normalizedTopic) continue;

    ideas.push({
      id: page.id,
      title,
      topic: pageTopic,
      shortDescription: descProp?.rich_text?.[0]?.plain_text ?? '',
      status: statusProp?.select?.name ?? null,
    });
  }
  return ideas;
}

/** Get all ideas with a specific status */
export async function getIdeasByStatus(status: string): Promise<IdeaRecord[]> {
  const dataSourceId = await getIdeasDataSourceId();
  const response = await (notion as unknown as { dataSources: { query: (args: { data_source_id: string; page_size: number }) => Promise<{ results: Array<{ object: string; id: string; properties: Record<string, unknown> }> }> } }).dataSources.query({
    data_source_id: dataSourceId,
    page_size: 100,
  });

  const normalizedStatus = status.toLowerCase().trim();
  const ideas: IdeaRecord[] = [];

  for (const page of response.results) {
    if (page.object !== 'page') continue;
    const props = page.properties;

    const titleProp = props['Title'] as { title?: Array<{ plain_text: string }> } | undefined;
    const topicProp = props['Topic'] as { rich_text?: Array<{ plain_text: string }> } | undefined;
    const descProp = props['Short Description'] as { rich_text?: Array<{ plain_text: string }> } | undefined;
    const statusProp = props['Status'] as { select?: { name: string } } | undefined;

    const title = titleProp?.title?.[0]?.plain_text ?? '';
    const pageStatus = statusProp?.select?.name ?? '';

    // Filter by status (case-insensitive)
    if (!title || pageStatus.toLowerCase().trim() !== normalizedStatus) continue;

    ideas.push({
      id: page.id,
      title,
      topic: topicProp?.rich_text?.[0]?.plain_text ?? '',
      shortDescription: descProp?.rich_text?.[0]?.plain_text ?? '',
      status: pageStatus,
    });
  }
  return ideas;
}

export async function getIdeaById(id: string): Promise<IdeaRecord | null> {
  const page = await notion.pages.retrieve({ page_id: id });

  if (page.object !== 'page' || !('properties' in page)) {
    return null;
  }

  const props = (page as any).properties as Record<string, any>;

  const titleProp = props['Title'];
  const topicProp = props['Topic'];
  const descProp = props['Short Description'];
  const statusProp = props['Status'];

  const title = titleProp?.title?.[0]?.plain_text ?? '';
  const topic = topicProp?.rich_text?.[0]?.plain_text ?? '';
  const shortDescription = descProp?.rich_text?.[0]?.plain_text ?? '';
  const status = statusProp?.select?.name ?? null;

  if (!title) {
    return null;
  }

  return {
    id: page.id,
    title,
    topic,
    shortDescription,
    status,
  };
}
