import { getIdeasByTopic } from "../../../src/lib/notion-ideas";

export async function runListIdeas(topic: string): Promise<void> {
  console.log(`Fetching ideas for topic: ${topic}\n`);

  const ideas = await getIdeasByTopic(topic);

  if (ideas.length === 0) {
    console.log("No ideas found for this topic.");
    return;
  }

  console.log(`Found ${ideas.length} ideas:\n`);

  for (const idea of ideas) {
    const status = idea.status ?? "Unknown";
    console.log(`[${status}] ${idea.id}`);
    console.log(`  Title: ${idea.title}`);
    console.log(`  Description: ${idea.shortDescription}\n`);
  }
}
