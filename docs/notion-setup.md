# Notion CMS Setup Guide

This guide explains how to configure your Notion workspace as a CMS for your Next.js blog.

## Prerequisites

- A Notion account
- A Notion integration (API key)
- A Notion database for blog posts

## Step 1: Create a Notion Integration

1. Go to [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click **"+ New integration"**
3. Give it a name (e.g., "My Blog")
4. Select the workspace where your blog database will live
5. Click **"Submit"**
6. Copy the **Internal Integration Token** (starts with `ntn_`)

## Step 2: Create Your Blog Database

1. In Notion, create a new **Database** (full page)
2. Name it "Blog Posts" or similar
3. Add the following properties:

### Required Properties

| Property Name | Type | Description |
|--------------|------|-------------|
| **Title** | Title | The post title (default property) |
| **Slug** | Text | URL-friendly identifier (e.g., "my-first-post") |
| **Status** | Select | Publication status with options: "Published", "Draft" |

### Optional Properties

| Property Name | Type | Description |
|--------------|------|-------------|
| **Tags** | Multi-select | Topic tags for the post |
| **Published Date** | Date | When the post was published |
| **Excerpt** | Text | Short summary for previews |
| **Cover Image** | Files & media | Cover image for the post |

## Step 3: Share Database with Integration

1. Open your Blog Posts database in Notion
2. Click the **"..."** menu (top right)
3. Click **"Connections"** → **"Connect to"**
4. Select your integration from the list
5. Click **"Confirm"**

## Step 4: Get Your Database ID

The database ID is in the URL when viewing your database:

```
https://www.notion.so/2b22d7d729d080e282bfdde1f112223e?v=...
                      ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                      This is your database ID
```

Or use the full URL format:
```
https://www.notion.so/workspace/DatabaseName-2b22d7d729d080e282bfdde1f112223e
```

## Step 5: Configure Environment Variables

Create a `.env` file in your project root:

```bash
# Notion Integration Token
NOTION_TOKEN=ntn_your_token_here

# Blog Database ID (without dashes)
BLOG_DATABASE_ID=2b22d7d729d080e282bfdde1f112223e
```

**Important**: Never commit your `.env` file to version control!

## Step 6: Test Your Connection

Run the test script to verify everything is set up correctly:

```bash
node scripts/test-notion-connection.js
```

You should see:
```
✅ All tests passed! Your Notion connection is working correctly.
```

## Step 7: Create Your First Post

### Option 1: Use the Sample Post Script

```bash
node scripts/create-sample-post.js
```

This creates a complete sample post with all required fields.

### Option 2: Create Manually in Notion

1. Open your Blog Posts database
2. Click **"+ New"** to create a new page
3. Fill in the required fields:
   - **Title**: "My First Post"
   - **Slug**: "my-first-post"
   - **Status**: Select "Published"
4. Add optional fields (tags, excerpt, etc.)
5. Write your content in the page body

## Step 8: View Your Blog

Start the development server:

```bash
npm run dev
```

Visit:
- **Homepage**: `http://localhost:3000` - Lists all published posts
- **Post detail**: `http://localhost:3000/posts/my-first-post` - Shows the full post
- **Tag filter**: `http://localhost:3000/tags/welcome` - Posts with specific tag

## Content Service API

The content service provides a clean API for accessing Notion data:

### List Published Posts

```typescript
import { listPublishedPosts } from '@/lib/notion-content';

// Get all published posts
const posts = await listPublishedPosts();

// Filter by tag
const taggedPosts = await listPublishedPosts({ tagSlug: 'welcome' });
```

### Get Single Post

```typescript
import { getPostBySlug } from '@/lib/notion-content';

const post = await getPostBySlug('my-first-post');
if (!post) {
  // Post not found or not published
}
```

### List All Tags

```typescript
import { listTags } from '@/lib/notion-content';

const tags = await listTags();
// Returns: [{ name: 'Welcome', slug: 'welcome' }, ...]
```

## Post Requirements

For a post to appear on your blog, it **must** have:

1. ✅ **Title** - Not empty
2. ✅ **Slug** - Not empty, URL-safe
3. ✅ **Status** - Set to "Published"

Posts missing any of these will be automatically excluded.

## Troubleshooting

### "Could not find database with ID"

**Cause**: Database not shared with integration

**Fix**: 
1. Open database in Notion
2. Click "..." → "Connections"
3. Add your integration

### "NOTION_TOKEN is not set"

**Cause**: Environment variables not loaded

**Fix**:
1. Verify `.env` file exists in project root
2. Check token format: `NOTION_TOKEN=ntn_...`
3. Restart dev server after changing `.env`

### Posts not showing on homepage

**Cause**: Post doesn't meet requirements

**Fix**:
1. Check Status is "Published" (not "Draft")
2. Verify Title and Slug are filled in
3. Check database is shared with integration

### Content not rendering

**Cause**: Notion blocks not supported

**Fix**: The renderer supports:
- Paragraphs, headings (H1-H3)
- Bulleted and numbered lists
- Quotes, code blocks
- Images, callouts, toggles

Unsupported blocks show: `[Unsupported block type: ...]`

## Best Practices

1. **Use consistent slugs**: Keep them lowercase, use hyphens, no spaces
2. **Set published dates**: Helps with sorting and display
3. **Add excerpts**: Improves preview cards on homepage
4. **Use tags wisely**: 2-5 tags per post is ideal
5. **Test locally**: Always preview posts before publishing

## Next Steps

- Add more posts to your database
- Customize the blog design in `src/app/page.tsx`
- Add category support (requires separate Categories database)
- Deploy to Vercel or your preferred platform

## Support

For issues or questions:
- Check the [Notion API docs](https://developers.notion.com/)
- Review the [Next.js documentation](https://nextjs.org/docs)
- Inspect browser console for errors
