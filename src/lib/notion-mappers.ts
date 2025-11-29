import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints';
import type { Category, Post, PostStatus, Tag } from './content-types';

const PUBLISHED_STATUS: PostStatus = 'Published';

const BLOG_PROPS = {
  title: 'Title',
  slug: 'Slug',
  status: 'Status',
  tags: 'Tags',
  publishedDate: 'Published Date',
  excerpt: 'Excerpt',
  coverImage: 'Cover Image',
  thumbnail: 'Thumbnail',
} as const;

function getPlainText(richText: { plain_text: string }[]): string {
  return richText.map((t) => t.plain_text).join('').trim();
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function mapPostFromPage(page: PageObjectResponse): Post | null {
  const { properties } = page;

  const titleProp = properties[BLOG_PROPS.title];
  const slugProp = properties[BLOG_PROPS.slug];
  const statusProp = properties[BLOG_PROPS.status];
  const tagsProp = properties[BLOG_PROPS.tags];
  const publishedDateProp = properties[BLOG_PROPS.publishedDate];
  const excerptProp = properties[BLOG_PROPS.excerpt];
  const coverImageProp = properties[BLOG_PROPS.coverImage];

  if (!titleProp || titleProp.type !== 'title' || titleProp.title.length === 0) {
    return null;
  }

  if (!slugProp || slugProp.type !== 'rich_text' || slugProp.rich_text.length === 0) {
    return null;
  }

  const rawSlug = getPlainText(slugProp.rich_text);
  const slug = slugify(rawSlug);

  if (!statusProp || statusProp.type !== 'select' || !statusProp.select) {
    return null;
  }

  const statusName = statusProp.select.name as PostStatus | null;

  if (statusName !== PUBLISHED_STATUS && statusName !== 'Draft') {
    // Unknown status; skip for now.
    return null;
  }

  const title = getPlainText(titleProp.title);

  const tags: Tag[] =
    tagsProp && tagsProp.type === 'multi_select'
      ? tagsProp.multi_select.map((t) => ({ name: t.name, slug: slugify(t.name) }))
      : [];

  const publishedDate =
    publishedDateProp && publishedDateProp.type === 'date' && publishedDateProp.date
      ? new Date(publishedDateProp.date.start)
      : null;

  const excerpt =
    excerptProp && excerptProp.type === 'rich_text' && excerptProp.rich_text.length > 0
      ? getPlainText(excerptProp.rich_text)
      : undefined;

  const coverImageUrl =
    coverImageProp && coverImageProp.type === 'files' && coverImageProp.files.length > 0
      ? coverImageProp.files[0].type === 'external'
        ? coverImageProp.files[0].external.url
        : coverImageProp.files[0].file.url
      : null;

  const thumbnailProp = properties[BLOG_PROPS.thumbnail];
  const thumbnailUrl =
    thumbnailProp && thumbnailProp.type === 'files' && thumbnailProp.files.length > 0
      ? thumbnailProp.files[0].type === 'external'
        ? thumbnailProp.files[0].external.url
        : thumbnailProp.files[0].file.url
      : null;

  const category: Category | null = null; // Category resolution handled separately.

  return {
    id: page.id,
    title,
    slug,
    status: statusName,
    category,
    tags,
    publishedDate,
    excerpt,
    coverImageUrl,
    thumbnailUrl,
    content: undefined,
  };
}
