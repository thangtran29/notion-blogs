import { generatePostFromIdea } from "../../../src/lib/openai-client";
import { getIdeaById, updateIdeaStatus, getIdeasByStatus, IdeaRecord } from "../../../src/lib/notion-ideas";
import { createDraftPostFromIdea, findCategoryByName } from "../../../src/lib/notion-posts-write";

async function generatePostForIdea(idea: IdeaRecord): Promise<{ success: boolean; error?: string }> {
  try {
    const post = await generatePostFromIdea({
      topic: idea.topic,
      title: idea.title,
      shortDescription: idea.shortDescription,
    });

    // Find category by topic name
    const categoryId = await findCategoryByName(idea.topic);
    if (!categoryId) {
      return { success: false, error: `Category not found for topic: ${idea.topic}` };
    }

    await createDraftPostFromIdea({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      tags: post.tags,
      categoryId,
      contentMarkdown: post.contentMarkdown,
    });

    // Update idea status to Done
    await updateIdeaStatus(idea.id, "Done");

    return { success: true };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function runGeneratePost(ideaId: string): Promise<void> {
  // Handle "all" - process all ideas with status "New"
  if (ideaId.toLowerCase() === 'all') {
    console.log('Fetching all ideas with status "New"...\n');

    const newIdeas = await getIdeasByStatus('New');

    if (newIdeas.length === 0) {
      console.log('No ideas with status "New" found.');
      return;
    }

    console.log(`Found ${newIdeas.length} ideas to process:\n`);
    for (const idea of newIdeas) {
      console.log(`  - ${idea.title} (${idea.topic})`);
    }
    console.log('');

    let successCount = 0;
    let failCount = 0;

    for (const idea of newIdeas) {
      console.log(`\n[${ successCount + failCount + 1}/${newIdeas.length}] Processing: ${idea.title}`);

      const result = await generatePostForIdea(idea);

      if (result.success) {
        successCount++;
        console.log(`  ✓ Post created successfully`);
      } else {
        failCount++;
        console.log(`  ✗ Failed: ${result.error}`);
      }
    }

    console.log(`\n${'─'.repeat(50)}`);
    console.log(`Done. Created ${successCount} posts, ${failCount} failed.`);
    return;
  }

  // Single idea processing
  console.log(`Generating post from idea: ${ideaId}\n`);

  const idea = await getIdeaById(ideaId);
  if (!idea) {
    throw new Error("Idea not found in Notion or missing Title.");
  }

  const post = await generatePostFromIdea({
    topic: idea.topic,
    title: idea.title,
    shortDescription: idea.shortDescription,
  });

  // Find category by topic name
  const categoryId = await findCategoryByName(idea.topic);
  if (!categoryId) {
    throw new Error(`Category not found for topic: ${idea.topic}. Please create the category in Notion first.`);
  }

  const pageId = await createDraftPostFromIdea({
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    tags: post.tags,
    categoryId,
    contentMarkdown: post.contentMarkdown,
  });

  // Update idea status to Done
  await updateIdeaStatus(ideaId, "Done");

  console.log(`\nDraft post created in Notion.`);
  console.log(`Page ID: ${pageId}`);
  console.log(`Slug: ${post.slug}`);
  console.log(`Tags: ${post.tags.join(", ")}`);
  console.log(`Category: ${idea.topic}`);
  console.log(`Idea status updated to: Done`);
}
