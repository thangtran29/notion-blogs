#!/usr/bin/env node
import 'dotenv/config';

import { runInteractiveMode } from "./cli/interactive";
import { runGenerateIdeas, runGeneratePost, runListIdeas, runModifyPost } from "./cli/commands";

function showHelp(): void {
  console.log(`
Blog CLI - Manage blog ideas and posts

Usage:
  npm run blog:cli                                    Interactive mode (menu)
  npm run blog:cli -- generate-ideas <topic> [query]  Generate ideas for a topic
  npm run blog:cli -- generate-post <ideaId>          Generate post from an idea
  npm run blog:cli -- generate-post all               Generate posts for all "New" ideas
  npm run blog:cli -- modify-post <postId> <query>    Modify a post with AI
  npm run blog:cli -- list-ideas <topic>              List existing ideas for a topic
  npm run blog:cli -- help                            Show this help

Examples:
  npm run blog:cli -- generate-ideas "Tâm lý"
  npm run blog:cli -- generate-ideas "Tâm lý" "stress management"
  npm run blog:cli -- generate-post "abc123-def456"
  npm run blog:cli -- generate-post all
  npm run blog:cli -- modify-post "abc123" "Add more examples and make it longer"
  npm run blog:cli -- list-ideas "Tâm lý"
`);
}

async function run() {
  const [, , command, ...rest] = process.argv;

  // No command = interactive mode
  if (!command) {
    await runInteractiveMode();
    return;
  }

  // Help
  if (["-h", "--help", "help"].includes(command)) {
    showHelp();
    return;
  }

  // Direct commands
  switch (command) {
    case "generate-ideas": {
      // Support: generate-ideas "topic" or generate-ideas "topic" "query"
      const topic = rest[0];
      const query = rest.slice(1).join(" ") || undefined;
      if (!topic) {
        console.error('Topic is required. Example: generate-ideas "Tâm lý" "stress management"');
        process.exit(1);
      }
      await runGenerateIdeas(topic, query);
      break;
    }

    case "generate-post": {
      const ideaId = rest[0];
      if (!ideaId) {
        console.error("Idea ID is required. Example: generate-post <notion_page_id>");
        process.exit(1);
      }
      await runGeneratePost(ideaId);
      break;
    }

    case "modify-post": {
      const postId = rest[0];
      const query = rest.slice(1).join(" ");
      if (!postId) {
        console.error('Post ID is required. Example: modify-post "abc123" "Add more examples"');
        process.exit(1);
      }
      if (!query) {
        console.error('Modification query is required. Example: modify-post "abc123" "Add more examples"');
        process.exit(1);
      }
      await runModifyPost(postId, query);
      break;
    }

    case "list-ideas": {
      const topic = rest.join(" ");
      if (!topic) {
        console.error('Topic is required. Example: list-ideas "Tâm lý"');
        process.exit(1);
      }
      await runListIdeas(topic);
      break;
    }

    default:
      console.error(`Unknown command: ${command}`);
      showHelp();
      process.exit(1);
  }
}

run().catch((error) => {
  console.error("Unexpected error:", error);
  process.exit(1);
});