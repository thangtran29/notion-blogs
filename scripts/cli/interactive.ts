import { select, input } from '@inquirer/prompts';
import { runGenerateIdeas, runGeneratePost, runListIdeas, runModifyPost } from './commands';
import { getConfig, setConfig } from './config';

const MENU_CHOICES = [
  { name: '📝 Generate Ideas', value: 'generate-ideas' },
  { name: '📄 Generate Post', value: 'generate-post' },
  { name: '✏️  Modify Post', value: 'modify-post' },
  { name: '📋 List Ideas', value: 'list-ideas' },
  { name: '⚙️  Settings', value: 'settings' },
  { name: '🚪 Exit', value: 'exit' },
];

const LANGUAGE_CHOICES = [
  { name: 'Vietnamese', value: 'Vietnamese' },
  { name: 'English', value: 'English' },
  { name: 'Japanese', value: 'Japanese' },
  { name: 'Korean', value: 'Korean' },
  { name: 'Chinese', value: 'Chinese' },
  { name: 'Custom...', value: 'custom' },
];

async function promptMainMenu(): Promise<string> {
  return select({
    message: 'What would you like to do?',
    choices: MENU_CHOICES,
  });
}

async function promptTopic(): Promise<string> {
  const topic = await input({
    message: 'Enter topic:',
    validate: (value) => value.trim() ? true : 'Topic is required',
  });
  return topic.trim();
}

async function promptIdeaId(): Promise<string> {
  const ideaId = await input({
    message: 'Enter idea ID (from Notion):',
    validate: (value) => value.trim() ? true : 'Idea ID is required',
  });
  return ideaId.trim();
}

async function promptQuery(): Promise<string | undefined> {
  const query = await input({
    message: 'Enter focus/query (optional, press Enter to skip):',
  });
  return query.trim() || undefined;
}

async function promptPostId(): Promise<string> {
  const postId = await input({
    message: 'Enter post ID (from Notion):',
    validate: (value) => value.trim() ? true : 'Post ID is required',
  });
  return postId.trim();
}

async function promptModifyQuery(): Promise<string> {
  const query = await input({
    message: 'What changes do you want to make?',
    validate: (value) => value.trim() ? true : 'Modification instruction is required',
  });
  return query.trim();
}

async function promptSettings(): Promise<void> {
  const config = getConfig();
  console.log(`\nCurrent settings:`);
  console.log(`  Language: ${config.language}`);
  console.log(`  Ideas count: ${config.ideasCount}\n`);

  const setting = await select({
    message: 'What would you like to change?',
    choices: [
      { name: `Language (current: ${config.language})`, value: 'language' },
      { name: 'Back to main menu', value: 'back' },
    ],
  });

  if (setting === 'language') {
    const language = await select({
      message: 'Select language:',
      choices: LANGUAGE_CHOICES,
    });

    if (language === 'custom') {
      const customLang = await input({
        message: 'Enter language name:',
        validate: (v) => v.trim() ? true : 'Language is required',
      });
      setConfig({ language: customLang.trim() });
      console.log(`✓ Language set to: ${customLang.trim()}`);
    } else {
      setConfig({ language });
      console.log(`✓ Language set to: ${language}`);
    }
  }
}

async function handleAction(action: string): Promise<boolean> {
  try {
    switch (action) {
      case 'generate-ideas': {
        const topic = await promptTopic();
        const query = await promptQuery();
        await runGenerateIdeas(topic, query);
        break;
      }
      case 'generate-post': {
        const ideaId = await promptIdeaId();
        await runGeneratePost(ideaId);
        break;
      }
      case 'modify-post': {
        const postId = await promptPostId();
        const query = await promptModifyQuery();
        await runModifyPost(postId, query);
        break;
      }
      case 'list-ideas': {
        const topic = await promptTopic();
        await runListIdeas(topic);
        break;
      }
      case 'settings': {
        await promptSettings();
        break;
      }
      case 'exit':
        console.log('Goodbye! 👋');
        return false;
      default:
        console.error(`Unknown action: ${action}`);
    }
  } catch (error) {
    console.error(`\n❌ Error: ${(error as Error).message}`);
  }

  return true;
}

export async function runInteractiveMode(): Promise<void> {
  console.log('\n🚀 Blog CLI - Interactive Mode\n');

  let continueLoop = true;
  while (continueLoop) {
    const action = await promptMainMenu();
    continueLoop = await handleAction(action);

    if (continueLoop) {
      console.log('\n' + '─'.repeat(50) + '\n');
    }
  }
}
