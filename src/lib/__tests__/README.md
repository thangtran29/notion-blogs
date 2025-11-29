# Unit Tests

This directory contains unit tests for the Notion content service.

## Setup

To run these tests, you need to install Jest and related dependencies:

```bash
npm install --save-dev jest @types/jest ts-jest @jest/globals
```

## Load Environment Variables (PowerShell)

Before running CLI commands that require `.env` variables, load them into your terminal session:

```powershell
Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*([^#]\S+)\s*=\s*(.*)') {
        $envVar = $matches[1]
        $envValue = $matches[2]
        [Environment]::SetEnvironmentVariable($envVar, $envValue)
        Write-Host "Set: $envVar=$envValue"
    }
}
```

## short cmd run 

```powershell
. .\scripts\load-env.ps1
```

## Blog CLI Commands

```bash
# Generate blog ideas for a topic
npm run blog:cli -- generate-ideas "Topic Name"

# Generate a full post from an idea
npm run blog:cli -- generate-post "<ideaId>"
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

## Test Files

- `notion-mappers.test.ts` - Tests for Notion data mapping functions
- `notion-content.test.ts` - Tests for content service functions (smoke tests)

## Current Status

- ✅ `notion-mappers.test.ts` - Fully implemented with mock data
- ⚠️ `notion-content.test.ts` - Placeholder tests (requires Notion client mocking)

## Extending Tests

To add full integration tests for `notion-content.ts`:

1. Mock the Notion client:
```typescript
jest.mock('../notion-client', () => ({
  notionClient: {
    databases: {
      retrieve: jest.fn(),
    },
    dataSources: {
      query: jest.fn(),
    },
    blocks: {
      children: {
        list: jest.fn(),
      },
    },
  },
  BLOG_DATABASE_ID: 'test-db-id',
  BLOG_CATEGORIES_DATABASE_ID: 'test-categories-id',
}));
```

2. Create mock responses matching Notion API structure

3. Test each function with various scenarios:
   - Success cases
   - Error handling
   - Edge cases (empty results, missing fields, etc.)

## Test Coverage Goals

- Mapping functions: 100% (critical for data integrity)
- Content service: 80%+ (core business logic)
- Error handling: 100% (ensure graceful failures)
