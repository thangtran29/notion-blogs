const { Client } = require('@notionhq/client');
const path = require('path');
const fs = require('fs');

// Load .env file manually (simple parser)
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  const envLocalPath = path.join(__dirname, '..', '.env.local');
  
  let envFile = envPath;
  if (fs.existsSync(envLocalPath)) {
    envFile = envLocalPath;
  } else if (!fs.existsSync(envPath)) {
    console.error('❌ No .env or .env.local file found!');
    process.exit(1);
  }

  const envContent = fs.readFileSync(envFile, 'utf-8');
  const lines = envContent.split('\n');
  
  lines.forEach(line => {
    line = line.trim();
    if (line && !line.startsWith('#')) {
      const [key, ...valueParts] = line.split('=');
      const value = valueParts.join('=').trim();
      if (key && value) {
        process.env[key.trim()] = value.replace(/^['"]|['"]$/g, '');
      }
    }
  });
  
  console.log(`Loaded environment from: ${envFile}\n`);
}

async function createSamplePost() {
  loadEnv();

  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.BLOG_DATABASE_ID;

  if (!token || !databaseId) {
    console.error('❌ Missing NOTION_TOKEN or BLOG_DATABASE_ID');
    process.exit(1);
  }

  const notion = new Client({ auth: token });

  console.log('=== Creating Sample Post ===\n');

  try {
    // Get the database to find the data source ID
    const database = await notion.databases.retrieve({
      database_id: databaseId,
    });

    const dataSources = database.data_sources;
    if (!dataSources || dataSources.length === 0) {
      console.error('❌ No data sources found in database');
      process.exit(1);
    }

    const dataSourceId = dataSources[0].id;
    console.log(`Using data source ID: ${dataSourceId}\n`);

    // Create a new page in the database
    const newPage = await notion.pages.create({
      parent: {
        type: 'database_id',
        database_id: databaseId,
      },
      properties: {
        'Title': {
          title: [
            {
              text: {
                content: 'Welcome to My Blog',
              },
            },
          ],
        },
        'Slug': {
          rich_text: [
            {
              text: {
                content: 'welcome-to-my-blog',
              },
            },
          ],
        },
        'Status': {
          select: {
            name: 'Published',
          },
        },
        'Tags': {
          multi_select: [
            { name: 'Welcome' },
            { name: 'Getting Started' },
          ],
        },
        'Published Date': {
          date: {
            start: new Date().toISOString().split('T')[0],
          },
        },
        'Excerpt': {
          rich_text: [
            {
              text: {
                content: 'This is my first blog post. Welcome to my new blog powered by Notion and Next.js!',
              },
            },
          ],
        },
      },
      children: [
        {
          object: 'block',
          type: 'heading_2',
          heading_2: {
            rich_text: [
              {
                text: {
                  content: 'Welcome!',
                },
              },
            ],
          },
        },
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [
              {
                text: {
                  content: 'This is a sample blog post created automatically. You can edit this page in Notion to customize the content.',
                },
              },
            ],
          },
        },
        {
          object: 'block',
          type: 'heading_3',
          heading_3: {
            rich_text: [
              {
                text: {
                  content: 'Features',
                },
              },
            ],
          },
        },
        {
          object: 'block',
          type: 'bulleted_list_item',
          bulleted_list_item: {
            rich_text: [
              {
                text: {
                  content: 'Write content in Notion',
                },
              },
            ],
          },
        },
        {
          object: 'block',
          type: 'bulleted_list_item',
          bulleted_list_item: {
            rich_text: [
              {
                text: {
                  content: 'Automatically synced to your Next.js blog',
                },
              },
            ],
          },
        },
        {
          object: 'block',
          type: 'bulleted_list_item',
          bulleted_list_item: {
            rich_text: [
              {
                text: {
                  content: 'Fast and modern UI',
                },
              },
            ],
          },
        },
      ],
    });

    console.log('✅ Sample post created successfully!\n');
    console.log(`Page ID: ${newPage.id}`);
    console.log(`Page URL: ${newPage.url}\n`);
    console.log('You can now:');
    console.log('1. View the post in Notion');
    console.log('2. Run "npm run dev" to see it on your blog');
    console.log('3. Edit the post in Notion and refresh your blog\n');

  } catch (error) {
    console.error('❌ Failed to create sample post:');
    console.error(`Error: ${error.message}\n`);
    
    if (error.code === 'validation_error') {
      console.error('This might be because:');
      console.error('- Property names in your database don\'t match (Title, Slug, Status, etc.)');
      console.error('- Property types are different than expected');
      console.error('- The Status select option "Published" doesn\'t exist\n');
    }
    
    process.exit(1);
  }
}

createSamplePost().catch((error) => {
  console.error('\n❌ Unexpected error:', error);
  process.exit(1);
});
