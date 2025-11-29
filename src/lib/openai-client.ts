type Idea = {
  title: string;
  shortDescription: string;
};

interface GeneratePostInput {
  topic: string;
  title: string;
  shortDescription: string;
}

interface GeneratedPost {
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  contentMarkdown: string;
}

function getApiKey(): string {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new Error("OPENAI_API_KEY environment variable is required for CLI usage");
  }
  return key;
}

function getModel(): string {
  return process.env.OPENAI_MODEL || "gpt-4.1-mini";
}

async function callOpenAI(prompt: string): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: getModel(),
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI API error: ${response.status} ${text}`);
  }

  const json = (await response.json()) as {
    choices: Array<{ message: { content: string } }>;
  };

  const content = json.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("Empty response from OpenAI");
  }

  return stripCodeFences(content);
}

/** Strip markdown code fences (```json ... ```) from response */
function stripCodeFences(text: string): string {
  const match = text.match(/^```(?:json)?\s*([\s\S]*?)```$/m);
  return match ? match[1].trim() : text;
}

export interface GenerateIdeasOptions {
  topic: string;
  query?: string;
  existingTitles?: string[];
  language?: string;
}

export async function generateIdeasForTopic(
  topicOrOptions: string | GenerateIdeasOptions,
  existingTitles: string[] = []
): Promise<Idea[]> {
  // Support both old signature and new options object
  const options: GenerateIdeasOptions = typeof topicOrOptions === 'string'
    ? { topic: topicOrOptions, existingTitles }
    : topicOrOptions;

  const { topic, query, language } = options;
  const titles = options.existingTitles ?? existingTitles;

  const existingSection = titles.length > 0
    ? `\n\nALREADY EXISTING IDEAS (do NOT duplicate these):\n${titles.map((t) => `- ${t}`).join('\n')}\n`
    : '';

  const querySection = query
    ? `\n\nFOCUS AREA: ${query}\nGenerate ideas specifically about this aspect of the topic.\n`
    : '';

  const languageSection = language
    ? `\n\nIMPORTANT: Write all content in ${language}.\n`
    : '';

  const prompt = `You are a blog idea generator. For the topic "${topic}", produce 5 concise blog ideas.
  ${languageSection}${querySection}${existingSection}
  Return JSON only, in the following format:
  [
    {"title": "...", "shortDescription": "..."}
  ]

  Titles should be clear and specific. Short descriptions should be 1–2 sentences.
  Generate NEW and UNIQUE ideas that are different from any existing ones.`;

  const raw = await callOpenAI(prompt);

  try {
    const parsed = JSON.parse(raw) as Idea[];
    return parsed.filter((i) => i.title && i.shortDescription);
  } catch (error) {
    throw new Error(`Failed to parse OpenAI ideas JSON: ${(error as Error).message}\nRaw: ${raw}`);
  }
}

export async function generatePostFromIdea(input: GeneratePostInput): Promise<GeneratedPost> {
  const { topic, title, shortDescription } = input;

  const prompt = `You are a technical blog writer.

  Topic: ${topic}
  Idea title: ${title}
  Idea description: ${shortDescription}

  Write a full blog post in Markdown.
  Also generate a short SEO-friendly slug and a 1–2 sentence excerpt.

  Return JSON only in this exact shape:
  {
    "title": "...",
    "slug": "kebab-case-slug",
    "excerpt": "...",
    "tags": ["tag1", "tag2", "tag3"],
    "contentMarkdown": "# Heading..."
  }

  Generate 3-5 relevant tags for SEO.`;

  const raw = await callOpenAI(prompt);

  try {
    const parsed = JSON.parse(raw) as GeneratedPost;
    if (!parsed.title || !parsed.slug || !parsed.excerpt || !parsed.contentMarkdown || !parsed.tags) {
      throw new Error("Missing fields in generated post");
    }
    return parsed;
  } catch (error) {
    throw new Error(`Failed to parse OpenAI post JSON: ${(error as Error).message}\nRaw: ${raw}`);
  }
}

export interface ModifyPostInput {
  title: string;
  excerpt: string;
  tags: string[];
  contentMarkdown: string;
  query: string;
  language?: string;
}

export interface ModifiedPost {
  title: string;
  excerpt: string;
  tags: string[];
  contentMarkdown: string;
  changes: string[];
}

/** Modify an existing post based on a query/instruction */
export async function modifyPost(input: ModifyPostInput): Promise<ModifiedPost> {
  const { title, excerpt, tags, contentMarkdown, query, language } = input;

  const languageSection = language
    ? `\n\nIMPORTANT: Write all content in ${language}.\n`
    : '';

  const prompt = `You are a blog editor. Modify the following blog post according to the user's instructions.
  ${languageSection}
  CURRENT POST:
  Title: ${title}
  Excerpt: ${excerpt}
  Tags: ${tags.join(', ')}
  
  Content:
  ${contentMarkdown}

  USER INSTRUCTION: ${query}

  Apply the requested changes while maintaining the overall structure and quality.
  Return JSON only in this exact shape:
  {
    "title": "...",
    "excerpt": "...",
    "tags": ["tag1", "tag2", "tag3"],
    "contentMarkdown": "# Heading...",
    "changes": ["Brief description of change 1", "Brief description of change 2"]
  }

  The "changes" array should list what was modified.`;

  const raw = await callOpenAI(prompt);

  try {
    const parsed = JSON.parse(raw) as ModifiedPost;
    if (!parsed.title || !parsed.excerpt || !parsed.contentMarkdown || !parsed.tags || !parsed.changes) {
      throw new Error("Missing fields in modified post");
    }
    return parsed;
  } catch (error) {
    throw new Error(`Failed to parse OpenAI modified post JSON: ${(error as Error).message}\nRaw: ${raw}`);
  }
}
