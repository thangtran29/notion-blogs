import type { BlockObjectResponse } from '@notionhq/client/build/src/api-endpoints';
import type { ReactElement } from 'react';

interface NotionRendererProps {
  blocks: unknown;
}

function isBlockObjectResponse(block: unknown): block is BlockObjectResponse {
  return (
    typeof block === 'object' &&
    block !== null &&
    'type' in block &&
    'id' in block
  );
}

type RichTextItem = { plain_text: string; href?: string | null };

function RichText({ richText }: { richText: RichTextItem[] }) {
  return (
    <>
      {richText.map((text, idx) => {
        if (text.href) {
          return (
            <a
              key={idx}
              href={text.href}
              className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400"
              target="_blank"
              rel="noopener noreferrer"
            >
              {text.plain_text}
            </a>
          );
        }
        return <span key={idx}>{text.plain_text}</span>;
      })}
    </>
  );
}

interface TableRowBlock {
  id: string;
  type: 'table_row';
  table_row: {
    cells: RichTextItem[][];
  };
}

interface TableBlock {
  id: string;
  type: 'table';
  table: {
    has_column_header: boolean;
    has_row_header: boolean;
    table_width: number;
  };
  children?: TableRowBlock[];
}

function isTableBlock(block: unknown): block is TableBlock {
  return (
    typeof block === 'object' &&
    block !== null &&
    'type' in block &&
    (block as { type: string }).type === 'table'
  );
}

function renderTable(block: TableBlock): ReactElement {
  const { id, table, children } = block;
  const hasColumnHeader = table.has_column_header;

  if (!children || children.length === 0) {
    return (
      <div key={id} className="mb-4 text-sm text-zinc-500">
        [Empty table]
      </div>
    );
  }

  return (
    <div key={id} className="mb-4 overflow-x-auto">
      <table className="min-w-full border-collapse border border-zinc-300 dark:border-zinc-600">
        <tbody>
          {children.map((row, rowIndex) => (
            <tr
              key={row.id}
              className={
                hasColumnHeader && rowIndex === 0
                  ? 'bg-zinc-100 dark:bg-zinc-800'
                  : ''
              }
            >
              {row.table_row.cells.map((cell, cellIndex) => {
                const CellTag = hasColumnHeader && rowIndex === 0 ? 'th' : 'td';
                return (
                  <CellTag
                    key={cellIndex}
                    className="border border-zinc-300 px-4 py-2 text-left dark:border-zinc-600"
                  >
                    <RichText richText={cell} />
                  </CellTag>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderBlock(block: BlockObjectResponse): ReactElement | null {
  const { type, id } = block;

  switch (type) {
    case 'paragraph': {
      const paragraph = block.paragraph;
      return (
        <p key={id} className="mb-4 leading-7">
          <RichText richText={paragraph.rich_text} />
        </p>
      );
    }

    case 'heading_1': {
      const heading = block.heading_1;
      return (
        <h1 key={id} className="mb-4 mt-8 text-3xl font-bold">
          <RichText richText={heading.rich_text} />
        </h1>
      );
    }

    case 'heading_2': {
      const heading = block.heading_2;
      return (
        <h2 key={id} className="mb-4 mt-6 text-2xl font-semibold">
          <RichText richText={heading.rich_text} />
        </h2>
      );
    }

    case 'heading_3': {
      const heading = block.heading_3;
      return (
        <h3 key={id} className="mb-3 mt-5 text-xl font-semibold">
          <RichText richText={heading.rich_text} />
        </h3>
      );
    }

    case 'bulleted_list_item': {
      const listItem = block.bulleted_list_item;
      return (
        <li key={id} className="mb-2 ml-6 list-disc">
          <RichText richText={listItem.rich_text} />
        </li>
      );
    }

    case 'numbered_list_item': {
      const listItem = block.numbered_list_item;
      return (
        <li key={id} className="mb-2 ml-6 list-decimal">
          <RichText richText={listItem.rich_text} />
        </li>
      );
    }

    case 'quote': {
      const quote = block.quote;
      return (
        <blockquote
          key={id}
          className="mb-4 border-l-4 border-zinc-300 pl-4 italic text-zinc-700 dark:border-zinc-600 dark:text-zinc-300"
        >
          <RichText richText={quote.rich_text} />
        </blockquote>
      );
    }

    case 'code': {
      const code = block.code;
      const codeText = code.rich_text.map((t) => t.plain_text).join('');
      return (
        <pre
          key={id}
          className="mb-4 overflow-x-auto rounded-lg bg-zinc-900 p-4 text-sm text-zinc-100"
        >
          <code>{codeText}</code>
        </pre>
      );
    }

    case 'divider': {
      return <hr key={id} className="my-6 border-zinc-300 dark:border-zinc-700" />;
    }

    case 'image': {
      const image = block.image;
      const imageUrl =
        image.type === 'external' ? image.external.url : image.file.url;
      const caption = image.caption?.[0]?.plain_text || '';

      return (
        <figure key={id} className="my-6">
          <img
            src={imageUrl}
            alt={caption}
            className="w-full rounded-lg"
          />
          {caption && (
            <figcaption className="mt-2 text-center text-sm text-zinc-600 dark:text-zinc-400">
              {caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case 'callout': {
      const callout = block.callout;
      return (
        <div
          key={id}
          className="mb-4 rounded-lg border border-zinc-300 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800"
        >
          <RichText richText={callout.rich_text} />
        </div>
      );
    }

    case 'toggle': {
      const toggle = block.toggle;
      return (
        <details key={id} className="mb-4">
          <summary className="cursor-pointer font-semibold">
            <RichText richText={toggle.rich_text} />
          </summary>
        </details>
      );
    }

    case 'table': {
      // Table block - will be handled specially in the main renderer
      // This case returns a placeholder; actual rendering happens in NotionRenderer
      return null;
    }

    case 'table_row': {
      // Table rows are handled within table rendering
      return null;
    }

    default:
      // Unsupported block type
      return (
        <div key={id} className="mb-4 text-sm text-zinc-500">
          [Unsupported block type: {type}]
        </div>
      );
  }
}

export default function NotionRenderer({ blocks }: NotionRendererProps) {
  if (!blocks || !Array.isArray(blocks)) {
    return <p className="text-zinc-500">No content available.</p>;
  }

  const blockElements: ReactElement[] = [];
  type ListType = { type: 'bulleted' | 'numbered'; items: ReactElement[] };
  let currentList: ListType | null = null;

  blocks.forEach((block) => {
    // Handle table blocks specially (they have children attached)
    if (isTableBlock(block)) {
      // Close any open list first
      if (currentList) {
        const list = currentList as ListType;
        blockElements.push(
          list.type === 'bulleted' ? (
            <ul key={`list-${blockElements.length}`} className="mb-4">
              {list.items}
            </ul>
          ) : (
            <ol key={`list-${blockElements.length}`} className="mb-4">
              {list.items}
            </ol>
          )
        );
        currentList = null;
      }
      blockElements.push(renderTable(block));
      return;
    }

    if (!isBlockObjectResponse(block)) {
      return;
    }

    const { type } = block;

    // Handle list grouping
    if (type === 'bulleted_list_item') {
      const item = renderBlock(block);
      if (!item) return;

      if (!currentList || currentList.type !== 'bulleted') {
        if (currentList) {
          // Close previous list
          blockElements.push(
            <ul key={`list-${blockElements.length}`} className="mb-4">
              {currentList.items}
            </ul>
          );
        }
        currentList = { type: 'bulleted', items: [] };
      }
      currentList.items.push(item);
    } else if (type === 'numbered_list_item') {
      const item = renderBlock(block);
      if (!item) return;

      if (!currentList || currentList.type !== 'numbered') {
        if (currentList) {
          // Close previous list
          const list = currentList as ListType;
          blockElements.push(
            list.type === 'bulleted' ? (
              <ul key={`list-${blockElements.length}`} className="mb-4">
                {list.items}
              </ul>
            ) : (
              <ol key={`list-${blockElements.length}`} className="mb-4">
                {list.items}
              </ol>
            )
          );
        }
        currentList = { type: 'numbered', items: [] };
      }
      currentList.items.push(item);
    } else {
      // Close any open list
      if (currentList) {
        const list = currentList as ListType;
        blockElements.push(
          list.type === 'bulleted' ? (
            <ul key={`list-${blockElements.length}`} className="mb-4">
              {list.items}
            </ul>
          ) : (
            <ol key={`list-${blockElements.length}`} className="mb-4">
              {list.items}
            </ol>
          )
        );
        currentList = null;
      }

      // Render non-list block
      const element = renderBlock(block);
      if (element) {
        blockElements.push(element);
      }
    }
  });

  // Close any remaining open list
  if (currentList) {
    const list = currentList as ListType;
    blockElements.push(
      list.type === 'bulleted' ? (
        <ul key={`list-${blockElements.length}`} className="mb-4">
          {list.items}
        </ul>
      ) : (
        <ol key={`list-${blockElements.length}`} className="mb-4">
          {list.items}
        </ol>
      )
    );
  }

  return <div className="notion-content">{blockElements}</div>;
}
