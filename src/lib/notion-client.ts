import { Client } from '@notionhq/client';

if (!process.env.NOTION_TOKEN) {
  // Fail fast in Node/server environments if the token is missing.
  // In Next.js this should only run on the server.
  throw new Error('NOTION_TOKEN environment variable is required');
}

export const notionClient = new Client({ auth: process.env.NOTION_TOKEN });

export const BLOG_DATABASE_ID = process.env.BLOG_DATABASE_ID;
export const BLOG_CATEGORIES_DATABASE_ID = process.env.BLOG_CATEGORIES_DATABASE_ID;

if (!BLOG_DATABASE_ID) {
  // This is a configuration error; callers rely on this being set.
  throw new Error('BLOG_DATABASE_ID environment variable is required');
}

// Categories database is optional for the very first iteration; callers
// should handle the case where BLOG_CATEGORIES_DATABASE_ID is undefined.
