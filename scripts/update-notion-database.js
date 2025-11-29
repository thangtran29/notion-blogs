const { Client } = require('@notionhq/client');

const notion = new Client({ auth: process.env.NOTION_TOKEN });

async function updateBlogDatabase() {
  const databaseId = process.env.BLOG_DATABASE_ID;
  if (!databaseId) {
    throw new Error('BLOG_DATABASE_ID env var is required');
  }

  console.log('DB ID:', databaseId);
  console.log('Token prefix:', process.env.NOTION_TOKEN?.slice(0, 8));

  const db = await notion.databases.retrieve({ database_id: databaseId });
  console.log('Database title:', db.title?.[0]?.plain_text);
  console.log(
    'Properties:',
    db.properties ? Object.keys(db.properties) : 'no properties field on db'
  );

  await notion.databases.update({
    database_id: databaseId,
    properties: {
      Title: { title: {} },
      Slug: { rich_text: {} },
      Status: {
        select: {
          options: [
            { name: 'Draft', color: 'gray' },
            { name: 'Published', color: 'green' },
          ],
        },
      },
      Category: {
        select: {
          options: [
            { name: 'Tech', color: 'blue' },
            { name: 'LifeStyle', color: 'yellow' },
          ],
        },
      },
      Tags: { multi_select: {} },
      'Published Date': { date: {} },
      Excerpt: { rich_text: {} },
      'Cover Image': { files: {} },
    },
  });

  console.log('Notion database schema updated.');
}

updateBlogDatabase().catch((err) => {
  console.error(err);
  process.exit(1);
});