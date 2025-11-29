import type { BlockObjectResponse } from '@notionhq/client/build/src/api-endpoints';

type RichTextItem = {
  plain_text: string;
  annotations?: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    underline?: boolean;
    code?: boolean;
  };
  href?: string | null;
};

function richTextToMarkdown(richText: RichTextItem[]): string {
  return richText.map((item) => {
    let text = item.plain_text;
    const ann = item.annotations;

    if (ann?.code) text = `\`${text}\``;
    if (ann?.bold) text = `**${text}**`;
    if (ann?.italic) text = `*${text}*`;
    if (ann?.strikethrough) text = `~~${text}~~`;
    if (item.href) text = `[${text}](${item.href})`;

    return text;
  }).join('');
}

/** Convert Notion blocks to Markdown string */
export function blocksToMarkdown(blocks: BlockObjectResponse[]): string {
  const lines: string[] = [];

  for (const block of blocks) {
    const type = block.type;

    switch (type) {
      case 'paragraph': {
        const content = block.paragraph;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(text);
        lines.push('');
        break;
      }

      case 'heading_1': {
        const content = block.heading_1;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(`# ${text}`);
        lines.push('');
        break;
      }

      case 'heading_2': {
        const content = block.heading_2;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(`## ${text}`);
        lines.push('');
        break;
      }

      case 'heading_3': {
        const content = block.heading_3;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(`### ${text}`);
        lines.push('');
        break;
      }

      case 'bulleted_list_item': {
        const content = block.bulleted_list_item;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(`- ${text}`);
        break;
      }

      case 'numbered_list_item': {
        const content = block.numbered_list_item;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(`1. ${text}`);
        break;
      }

      case 'to_do': {
        const content = block.to_do;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        const checkbox = content.checked ? '[x]' : '[ ]';
        lines.push(`- ${checkbox} ${text}`);
        break;
      }

      case 'toggle': {
        const content = block.toggle;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(`<details><summary>${text}</summary></details>`);
        lines.push('');
        break;
      }

      case 'code': {
        const content = block.code;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        const lang = content.language || '';
        lines.push(`\`\`\`${lang}`);
        lines.push(text);
        lines.push('```');
        lines.push('');
        break;
      }

      case 'quote': {
        const content = block.quote;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(`> ${text}`);
        lines.push('');
        break;
      }

      case 'callout': {
        const content = block.callout;
        const text = richTextToMarkdown(content.rich_text as RichTextItem[]);
        lines.push(`> **Note:** ${text}`);
        lines.push('');
        break;
      }

      case 'divider': {
        lines.push('---');
        lines.push('');
        break;
      }

      case 'image': {
        const content = block.image;
        const url = content.type === 'external' ? content.external.url : content.file.url;
        const caption = content.caption?.length
          ? richTextToMarkdown(content.caption as RichTextItem[])
          : 'image';
        lines.push(`![${caption}](${url})`);
        lines.push('');
        break;
      }

      default:
        // Skip unsupported block types
        break;
    }
  }

  return lines.join('\n').trim();
}
