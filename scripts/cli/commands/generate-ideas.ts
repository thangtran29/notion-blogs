import { generateIdeasForTopic } from "../../../src/lib/openai-client";
import { createIdea, getIdeasByTopic } from "../../../src/lib/notion-ideas";
import { filterSimilarIdeas } from "../../../src/lib/similarity";
import { getConfig } from "../config";

export async function runGenerateIdeas(topic: string, query?: string): Promise<void> {
  const config = getConfig();

  // Fetch existing ideas to avoid duplicates
  const existingIdeas = await getIdeasByTopic(topic);
  const existingTitles = existingIdeas.map((i) => i.title);

  if (existingTitles.length > 0) {
    console.log(`Found ${existingTitles.length} existing ideas for "${topic}". Will generate unique ones.\n`);
  }

  const focusInfo = query ? ` (focus: ${query})` : '';
  console.log(`Generating ideas for topic: ${topic}${focusInfo}`);
  console.log(`Language: ${config.language}\n`);

  const ideas = await generateIdeasForTopic({
    topic,
    query,
    existingTitles,
    language: config.language,
  });

  // Use TF-IDF to filter out similar ideas
  const { accepted, rejected } = filterSimilarIdeas(ideas, existingTitles);

  for (const { idea, matchedTitle, score } of rejected) {
    console.log(`⏭ Skipped similar (${score}): "${idea.title}" ~ "${matchedTitle}"`);
  }

  const created: Array<{ id: string; title: string }> = [];
  for (const idea of accepted) {
    const record = await createIdea({
      title: idea.title,
      topic,
      shortDescription: idea.shortDescription,
    });
    created.push({ id: record.id, title: record.title });
    console.log(`✓ Created idea: ${record.id} — ${record.title}`);
  }

  console.log(`\nDone. Created ${created.length} new ideas (${rejected.length} similar skipped).`);
}
