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
    console.error('   Create a .env file in the project root with:');
    console.error('   NOTION_TOKEN=your_token_here');
    console.error('   BLOG_DATABASE_ID=your_database_id_here\n');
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

async function testNotionConnection() {
  loadEnv();
  console.log('=== Notion Connection Test ===\n');

  // Check environment variables
  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.BLOG_DATABASE_ID;

  console.log('1. Environment Variables:');
  console.log(`   NOTION_TOKEN: ${token ? '✓ Set (length: ' + token.length + ')' : '✗ Missing'}`);
  console.log(`   BLOG_DATABASE_ID: ${databaseId || '✗ Missing'}\n`);

  if (!token) {
    console.error('❌ NOTION_TOKEN is not set!');
    process.exit(1);
  }

  if (!databaseId) {
    console.error('❌ BLOG_DATABASE_ID is not set!');
    process.exit(1);
  }

  // Initialize client
  const notion = new Client({ auth: token });

  // Test 1: Check bot user
  console.log('2. Testing Bot User Access:');
  try {
    const botUser = await notion.users.me();
    console.log(`   ✓ Bot user: ${botUser.name || botUser.id}`);
    console.log(`   Type: ${botUser.type}\n`);
  } catch (error) {
    console.error(`   ❌ Failed to get bot user:`, error.message);
    process.exit(1);
  }

  // Test 2: Try to retrieve the database
  console.log('3. Testing Database Access:');
  try {
    const database = await notion.databases.retrieve({
      database_id: databaseId,
    });
    console.log(`   ✓ Database found: ${database.title?.[0]?.plain_text || 'Untitled'}`);
    console.log(`   Created: ${database.created_time}`);
    
    // Debug: Show what's in the database object
    console.log(`   Database object keys: ${Object.keys(database).join(', ')}`);
    console.log(`   Data sources:`, JSON.stringify(database.data_sources, null, 2));
    
    if (database.data_sources && Array.isArray(database.data_sources) && database.data_sources.length > 0) {
      console.log(`\n   ✓ Data sources found: ${database.data_sources.length} source(s)`);
      const firstSource = database.data_sources[0];
      console.log(`   First data source ID: ${firstSource.id}`);
      console.log(`   First data source type: ${firstSource.type}\n`);
    } else {
      console.log(`\n   ⚠ No data sources found\n`);
    }
  } catch (error) {
    console.error(`   ❌ Failed to retrieve database:`);
    console.error(`   Error: ${error.message}`);
    console.error(`\n   Possible causes:`);
    console.error(`   - Database ID is incorrect`);
    console.error(`   - Database is not shared with your integration`);
    console.error(`   - Integration doesn't have permission\n`);
    console.error(`   To fix:`);
    console.error(`   1. Open your database in Notion`);
    console.error(`   2. Click "Share" (top right)`);
    console.error(`   3. Add your integration and give it access\n`);
    process.exit(1);
  }

  // Test 3: Try to query using data source ID
  console.log('4. Testing Database Query:');
  try {
    // First, get the database to find the data source ID
    const database = await notion.databases.retrieve({
      database_id: databaseId,
    });
    
    if (database.data_sources && database.data_sources.length > 0) {
      const dataSourceId = database.data_sources[0].id;
      console.log(`   Using data source ID: ${dataSourceId}`);
      
      const response = await notion.dataSources.query({
        data_source_id: dataSourceId,
        page_size: 5,
      });
      console.log(`   ✓ Query successful`);
      console.log(`   Total results: ${response.results.length}`);
      if (response.results.length > 0) {
        const firstPage = response.results[0];
        console.log(`   First page ID: ${firstPage.id}`);
        console.log(`   First page object type: ${firstPage.object}\n`);
      } else {
        console.log(`   (No pages found in database)\n`);
      }
    } else {
      console.log(`   ⚠ No data sources available to query\n`);
    }
  } catch (error) {
    console.error(`   ❌ Failed to query database:`);
    console.error(`   Error: ${error.message}\n`);
    process.exit(1);
  }

  console.log('✅ All tests passed! Your Notion connection is working correctly.\n');
}

testNotionConnection().catch((error) => {
  console.error('\n❌ Unexpected error:', error);
  process.exit(1);
});
