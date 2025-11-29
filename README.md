This is a [Next.js](https://nextjs.org) blog powered by Notion as a CMS.

## Features

- 📝 **Notion as CMS** - Write and manage content in Notion
- 🎨 **Modern UI** - Clean, responsive design with Tailwind CSS
- 🚀 **Fast Performance** - Static generation with Next.js App Router
- 🏷️ **Tag Filtering** - Browse posts by tags
- 📱 **Mobile Friendly** - Responsive design for all devices
- 🌙 **Dark Mode Ready** - Built-in dark mode support

## Quick Start

### 1. Set Up Notion

Follow the [Notion Setup Guide](./docs/notion-setup.md) to:
- Create a Notion integration
- Set up your blog database
- Get your API credentials

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```bash
NOTION_TOKEN=ntn_your_token_here
BLOG_DATABASE_ID=your_database_id_here
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to see your blog.

### 5. Create Your First Post

Use the sample post script:

```bash
node scripts/create-sample-post.js
```

Or create a post manually in your Notion database with:
- **Title**: Your post title
- **Slug**: url-friendly-slug
- **Status**: Published

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Blog homepage
│   ├── posts/[slug]/      # Post detail pages
│   └── tags/[slug]/       # Tag filter pages
├── components/            # React components
│   └── notion-renderer.tsx # Notion block renderer
└── lib/                   # Core logic
    ├── content-types.ts   # TypeScript interfaces
    ├── notion-client.ts   # Notion API client
    ├── notion-content.ts  # Content service API
    └── notion-mappers.ts  # Data transformation
```

## Content Service API

```typescript
// List all published posts
import { listPublishedPosts } from '@/lib/notion-content';
const posts = await listPublishedPosts();

// Filter by tag
const taggedPosts = await listPublishedPosts({ tagSlug: 'welcome' });

// Get single post
import { getPostBySlug } from '@/lib/notion-content';
const post = await getPostBySlug('my-first-post');

// List all tags
import { listTags } from '@/lib/notion-content';
const tags = await listTags();
```

## Blog CLI

AI-powered command-line tool for content generation and management.

### Quick Start

```bash
# Interactive mode (recommended)
npm run blog:cli

# Or use direct commands
npm run blog:cli -- generate-ideas "Topic Name"
npm run blog:cli -- generate-post "<ideaId>"
npm run blog:cli -- modify-post "<postId>" "Make it longer"
npm run blog:cli -- list-ideas "Topic Name"
```

### Commands

| Command | Description |
|---------|-------------|
| `generate-ideas "Topic"` | Generate 5 blog ideas |
| `generate-ideas "Topic" "focus"` | Generate focused ideas |
| `generate-post "<ideaId>"` | Create post from idea |
| `modify-post "<postId>" "query"` | Edit post with AI |
| `list-ideas "Topic"` | List existing ideas |

### Features

- **AI Generation**: Ideas and posts via OpenAI
- **AI Editing**: Modify posts with natural language
- **Duplicate Detection**: TF-IDF similarity filtering
- **Auto-tagging**: SEO tags generated automatically
- **Language Config**: Vietnamese, English, or custom

See [Features Documentation](./docs/features.md) for details.

---

## Documentation

- [Notion Setup Guide](./docs/notion-setup.md) - Complete setup instructions
- [Features Overview](./docs/features.md) - All features documentation
- [Blog CLI Spec](./specs/003-blog-cli/spec.md) - CLI specification

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Notion API Documentation](https://developers.notion.com/)
- [Tailwind CSS](https://tailwindcss.com/docs)

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
