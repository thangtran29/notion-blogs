# Blog Features

This document summarizes the current features implemented in the blog platform.

## 1. Content Management (Notion Integration)

The blog uses Notion as a headless CMS for content management.

### Databases
- **Blog Posts**: Main content database with title, slug, status, excerpt, tags, categories, and content
- **Categories**: Taxonomy for organizing posts
- **Ideas**: Content pipeline for blog idea management

### Capabilities
- Fetch published posts from Notion
- Query posts by category or tag
- Create draft posts programmatically
- Manage blog ideas with status tracking

**Related files**: `src/lib/notion-*.ts`

---

## 2. Theme Toggle (Light/Dark Mode)

Users can switch between light and dark themes.

### Features
- Toggle button in top-right corner
- Theme priority: Browser preference → User setting → Dark default
- Smooth transitions between themes
- Persistent preference via localStorage
- Reusable color palette for both themes

**Spec**: `specs/002-theme-toggle/`

---

## 3. Blog CLI

Command-line tool for content generation and management.

### Commands

| Command | Description |
|---------|-------------|
| `npm run blog:cli` | Interactive mode with menu |
| `npm run blog:cli -- generate-ideas "Topic"` | Generate 5 blog ideas for a topic |
| `npm run blog:cli -- generate-ideas "Topic" "query"` | Generate ideas with specific focus |
| `npm run blog:cli -- generate-post "<ideaId>"` | Generate full post from an idea |
| `npm run blog:cli -- modify-post "<postId>" "query"` | Modify existing post with AI |
| `npm run blog:cli -- list-ideas "Topic"` | List existing ideas for a topic |
| `npm run blog:cli -- help` | Show usage instructions |

### Features
- **AI-powered generation**: Uses OpenAI for ideas and posts
- **AI-powered editing**: Modify existing posts with natural language instructions
- **Duplicate detection**: TF-IDF similarity prevents duplicate ideas
- **Auto-categorization**: Links posts to categories based on topic
- **Auto-tagging**: Generates 3-5 SEO tags per post
- **Status tracking**: Updates idea status to "Done", post status to "Modified"
- **Markdown conversion**: Bidirectional conversion between Notion blocks and markdown
- **Language configuration**: Generate content in Vietnamese, English, or custom language
- **Focus queries**: Generate more specific ideas with optional focus parameter

### Interactive Menu

```
📝 Generate Ideas    - Create new blog ideas for a topic
📄 Generate Post     - Create full post from an idea
✏️  Modify Post       - Edit existing post with AI
📋 List Ideas        - View ideas for a topic
⚙️  Settings          - Configure language and preferences
🚪 Exit              - Close the CLI
```

**Spec**: `specs/003-blog-cli/`

---

## 4. Development Tools

### Environment Setup
```powershell
# Load environment variables
. .\scripts\load-env.ps1
```

### Testing
```bash
# Run all tests
npm test

# Run with UI
npm run test:ui
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js |
| Styling | Tailwind CSS |
| CMS | Notion API |
| AI | OpenAI API |
| CLI | @inquirer/prompts |
| NLP | natural (TF-IDF) |
| Testing | Vitest, Playwright |

---

## Roadmap

Future features to consider:
- [ ] Bulk post generation from multiple ideas
- [ ] SEO optimization suggestions
- [ ] Image generation for posts
- [ ] Scheduled publishing
- [ ] Analytics integration
- [ ] Post versioning/history
- [ ] Batch modifications across multiple posts
