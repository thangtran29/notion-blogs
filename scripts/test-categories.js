const { Client } = require('@notionhq/client');
const path = require('path');
const fs = require('fs');

// Load .env file manually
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

async function testCategories() {
  loadEnv();

  const token = process.env.NOTION_TOKEN;
  const categoriesDbId = process.env.BLOG_CATEGORIES_DATABASE_ID;

  console.log('=== Categories Database Test ===\n');
  console.log('1. Environment Variables:');
  console.log(`   NOTION_TOKEN: ${token ? '✓ Set' : '✗ Missing'}`);
  console.log(`   BLOG_CATEGORIES_DATABASE_ID: ${categoriesDbId || '✗ Missing'}\n`);

  if (!token) {
    console.error('❌ NOTION_TOKEN is not set!');
    process.exit(1);
  }

  if (!categoriesDbId) {
    console.error('❌ BLOG_CATEGORIES_DATABASE_ID is not set!');
    console.error('   Please add it to your .env file:\n');
    console.error('   BLOG_CATEGORIES_DATABASE_ID=your_categories_database_id_here\n');
    process.exit(1);
  }

  const notion = new Client({ auth: token });

  // Test: Retrieve categories database
  console.log('2. Testing Categories Database Access:');
  try {
    const database = await notion.databases.retrieve({
      database_id: categoriesDbId,
    });
    console.log(`   ✓ Database found: ${database.title?.[0]?.plain_text || 'Untitled'}`);
    console.log(`   Created: ${database.created_time}`);
    
    if (database.data_sources && database.data_sources.length > 0) {
      const dataSourceId = database.data_sources[0].id;
      console.log(`   Data source ID: ${dataSourceId}\n`);
      
      // Test: Query categories
      console.log('3. Testing Categories Query:');
      const response = await notion.dataSources.query({
        data_source_id: dataSourceId,
        page_size: 100,
      });
      
      console.log(`   ✓ Query successful`);
      console.log(`   Total categories: ${response.results.length}\n`);
      
      if (response.results.length === 0) {
        console.log('   ⚠️  No categories found in database!');
        console.log('   Please add some categories to your Categories database:\n');
        console.log('   1. Open your Categories database in Notion');
        console.log('   2. Add a new page with:');
        console.log('      - Name: "Technology" (or any category name)');
        console.log('      - Slug: "technology" (lowercase, no spaces)\n');
      } else {
        console.log('4. Categories Found:');
        response.results.forEach((result, idx) => {
          if (result.object === 'page') {
            const props = result.properties;
            const name = props.Name?.title?.[0]?.plain_text || 'Untitled';
            const slug = props.Slug?.rich_text?.[0]?.plain_text || 'no-slug';
            console.log(`   ${idx + 1}. ${name} (slug: ${slug})`);
          }
        });
        console.log('');
      }
    } else {
      console.log('   ⚠️  No data sources found\n');
    }
    
    console.log('✅ Categories database is configured correctly!\n');
    
  } catch (error) {
    console.error(`   ❌ Failed to access categories database:`);
    console.error(`   Error: ${error.message}\n`);
    console.error('   Possible causes:');
    console.error('   - Database ID is incorrect');
    console.error('   - Database is not shared with your integration');
    console.error('   - Integration doesn\'t have permission\n');
    console.error('   To fix:');
    console.error('   1. Open your Categories database in Notion');
    console.error('   2. Click "..." → "Connections"');
    console.error('   3. Add your integration and give it access\n');
    process.exit(1);
  }
}

testCategories().catch((error) => {
  console.error('\n❌ Unexpected error:', error);
  process.exit(1);
});
