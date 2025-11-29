import { modifyPost } from "../../../src/lib/openai-client";
import { getPostById, updatePost } from "../../../src/lib/notion-posts-write";
import { getConfig } from "../config";

export async function runModifyPost(postId: string, query: string): Promise<void> {
  const config = getConfig();

  console.log(`Fetching post: ${postId}\n`);

  const post = await getPostById(postId);
  if (!post) {
    throw new Error("Post not found in Notion or missing Title.");
  }

  console.log(`Post found: "${post.title}"`);
  console.log(`Current status: ${post.status}`);
  console.log(`Language: ${config.language}`);
  console.log(`\nModifying post with instruction: "${query}"\n`);

  const modified = await modifyPost({
    title: post.title,
    excerpt: post.excerpt,
    tags: post.tags,
    contentMarkdown: post.contentMarkdown,
    query,
    language: config.language,
  });

  // Update the post in Notion
  await updatePost(postId, {
    title: modified.title,
    excerpt: modified.excerpt,
    tags: modified.tags,
    contentMarkdown: modified.contentMarkdown,
    status: 'Modified',
  });

  console.log(`✓ Post updated successfully!\n`);
  console.log(`Changes made:`);
  for (const change of modified.changes) {
    console.log(`  - ${change}`);
  }
  console.log(`\nNew title: ${modified.title}`);
  console.log(`New excerpt: ${modified.excerpt}`);
  console.log(`Tags: ${modified.tags.join(', ')}`);
  console.log(`Status: Modified`);
}
