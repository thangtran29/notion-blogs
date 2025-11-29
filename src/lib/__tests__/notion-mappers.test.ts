import { describe, it, expect } from '@jest/globals';
import { mapPostFromPage } from '../notion-mappers';
import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints';

describe('notion-mappers', () => {
  describe('mapPostFromPage', () => {
    it('should return null when title is missing', () => {
      const mockPage = {
        id: 'test-id',
        properties: {
          Slug: {
            type: 'rich_text',
            rich_text: [{ plain_text: 'test-slug' }],
          },
          Status: {
            type: 'select',
            select: { name: 'Published' },
          },
        },
      } as unknown as PageObjectResponse;

      const result = mapPostFromPage(mockPage);
      expect(result).toBeNull();
    });

    it('should return null when slug is missing', () => {
      const mockPage = {
        id: 'test-id',
        properties: {
          Title: {
            type: 'title',
            title: [{ plain_text: 'Test Post' }],
          },
          Status: {
            type: 'select',
            select: { name: 'Published' },
          },
        },
      } as unknown as PageObjectResponse;

      const result = mapPostFromPage(mockPage);
      expect(result).toBeNull();
    });

    it('should return null when status is missing', () => {
      const mockPage = {
        id: 'test-id',
        properties: {
          Title: {
            type: 'title',
            title: [{ plain_text: 'Test Post' }],
          },
          Slug: {
            type: 'rich_text',
            rich_text: [{ plain_text: 'test-slug' }],
          },
        },
      } as unknown as PageObjectResponse;

      const result = mapPostFromPage(mockPage);
      expect(result).toBeNull();
    });

    it('should map a valid post with all required fields', () => {
      const mockPage = {
        id: 'test-id',
        properties: {
          Title: {
            type: 'title',
            title: [{ plain_text: 'Test Post' }],
          },
          Slug: {
            type: 'rich_text',
            rich_text: [{ plain_text: 'test-post' }],
          },
          Status: {
            type: 'select',
            select: { name: 'Published' },
          },
          Tags: {
            type: 'multi_select',
            multi_select: [
              { name: 'Tech' },
              { name: 'Tutorial' },
            ],
          },
          'Published Date': {
            type: 'date',
            date: { start: '2025-01-01' },
          },
          Excerpt: {
            type: 'rich_text',
            rich_text: [{ plain_text: 'This is a test post' }],
          },
        },
      } as unknown as PageObjectResponse;

      const result = mapPostFromPage(mockPage);
      
      expect(result).not.toBeNull();
      expect(result?.id).toBe('test-id');
      expect(result?.title).toBe('Test Post');
      expect(result?.slug).toBe('test-post');
      expect(result?.status).toBe('Published');
      expect(result?.tags).toHaveLength(2);
      expect(result?.tags[0].name).toBe('Tech');
      expect(result?.tags[0].slug).toBe('tech');
      expect(result?.publishedDate).toBeInstanceOf(Date);
      expect(result?.excerpt).toBe('This is a test post');
    });

    it('should handle posts with Draft status', () => {
      const mockPage = {
        id: 'test-id',
        properties: {
          Title: {
            type: 'title',
            title: [{ plain_text: 'Draft Post' }],
          },
          Slug: {
            type: 'rich_text',
            rich_text: [{ plain_text: 'draft-post' }],
          },
          Status: {
            type: 'select',
            select: { name: 'Draft' },
          },
        },
      } as unknown as PageObjectResponse;

      const result = mapPostFromPage(mockPage);
      
      expect(result).not.toBeNull();
      expect(result?.status).toBe('Draft');
    });

    it('should handle posts without optional fields', () => {
      const mockPage = {
        id: 'test-id',
        properties: {
          Title: {
            type: 'title',
            title: [{ plain_text: 'Minimal Post' }],
          },
          Slug: {
            type: 'rich_text',
            rich_text: [{ plain_text: 'minimal-post' }],
          },
          Status: {
            type: 'select',
            select: { name: 'Published' },
          },
        },
      } as unknown as PageObjectResponse;

      const result = mapPostFromPage(mockPage);
      
      expect(result).not.toBeNull();
      expect(result?.tags).toEqual([]);
      expect(result?.publishedDate).toBeNull();
      expect(result?.excerpt).toBeUndefined();
      expect(result?.coverImageUrl).toBeNull();
    });
  });
});
