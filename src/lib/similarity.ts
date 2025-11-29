import natural from 'natural';

const TfIdf = natural.TfIdf;

const SIMILARITY_THRESHOLD = 0.6;

/**
 * Check if a new title is similar to any existing titles using TF-IDF
 * Returns the most similar title and score if above threshold
 */
export function findSimilarTitle(
  newTitle: string,
  existingTitles: string[]
): { similar: boolean; matchedTitle?: string; score?: number } {
  if (existingTitles.length === 0) {
    return { similar: false };
  }

  const tfidf = new TfIdf();

  // Add all existing titles as documents
  for (const title of existingTitles) {
    tfidf.addDocument(title.toLowerCase());
  }

  // Add the new title as the last document
  const newTitleLower = newTitle.toLowerCase();
  tfidf.addDocument(newTitleLower);

  const newDocIndex = existingTitles.length;
  let maxScore = 0;
  let matchedIndex = -1;

  // Get terms from the new title
  const newTerms: string[] = [];
  tfidf.listTerms(newDocIndex).forEach((item) => {
    newTerms.push(item.term);
  });

  // Calculate cosine similarity with each existing document
  for (let i = 0; i < existingTitles.length; i++) {
    let dotProduct = 0;
    let normNew = 0;
    let normExisting = 0;

    for (const term of newTerms) {
      const tfidfNew = tfidf.tfidf(term, newDocIndex);
      const tfidfExisting = tfidf.tfidf(term, i);

      dotProduct += tfidfNew * tfidfExisting;
      normNew += tfidfNew * tfidfNew;
    }

    // Get terms from existing document for norm calculation
    tfidf.listTerms(i).forEach((item) => {
      const tfidfExisting = tfidf.tfidf(item.term, i);
      normExisting += tfidfExisting * tfidfExisting;
    });

    const similarity = normNew > 0 && normExisting > 0
      ? dotProduct / (Math.sqrt(normNew) * Math.sqrt(normExisting))
      : 0;

    if (similarity > maxScore) {
      maxScore = similarity;
      matchedIndex = i;
    }
  }

  if (maxScore >= SIMILARITY_THRESHOLD && matchedIndex >= 0) {
    return {
      similar: true,
      matchedTitle: existingTitles[matchedIndex],
      score: Math.round(maxScore * 100) / 100,
    };
  }

  return { similar: false };
}

/**
 * Filter out ideas that are similar to existing ones
 */
export function filterSimilarIdeas<T extends { title: string }>(
  newIdeas: T[],
  existingTitles: string[]
): { accepted: T[]; rejected: Array<{ idea: T; matchedTitle: string; score: number }> } {
  const accepted: T[] = [];
  const rejected: Array<{ idea: T; matchedTitle: string; score: number }> = [];

  // Build up titles as we accept them to also check against each other
  const allTitles = [...existingTitles];

  for (const idea of newIdeas) {
    const result = findSimilarTitle(idea.title, allTitles);

    if (result.similar && result.matchedTitle && result.score) {
      rejected.push({
        idea,
        matchedTitle: result.matchedTitle,
        score: result.score,
      });
    } else {
      accepted.push(idea);
      allTitles.push(idea.title); // Add to check against subsequent ideas
    }
  }

  return { accepted, rejected };
}
