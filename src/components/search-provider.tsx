'use client';

import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from 'react';
import { loadSearchIndex, searchPosts, isSearchIndexLoaded, isSearchIndexLoading } from '@/lib/search';
import type { SearchablePost } from '@/lib/content-types';

interface SearchContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  query: string;
  setQuery: (query: string) => void;
  results: SearchablePost[];
  isLoading: boolean;
  isIndexLoaded: boolean;
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
}

const SearchContext = createContext<SearchContextValue | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchablePost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isIndexLoaded, setIsIndexLoaded] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const loadingRef = useRef(false);

  // Load search index when modal opens
  useEffect(() => {
    if (!isOpen || isSearchIndexLoaded() || isSearchIndexLoading() || loadingRef.current) {
      return;
    }

    loadingRef.current = true;
    setIsLoading(true);

    loadSearchIndex()
      .then(() => {
        setIsIndexLoaded(true);
      })
      .catch(console.error)
      .finally(() => {
        setIsLoading(false);
        loadingRef.current = false;
      });
  }, [isOpen]);

  // Update search results when query changes (using callback pattern)
  const handleQueryChange = useCallback((newQuery: string) => {
    setQuery(newQuery);
    if (isSearchIndexLoaded()) {
      const searchResults = searchPosts(newQuery);
      setResults(searchResults);
      setSelectedIndex(0);
    }
  }, []);

  // Re-search when index loads and there's a pending query
  useEffect(() => {
    if (isIndexLoaded && query) {
      const searchResults = searchPosts(query);
      setResults(searchResults);
    }
  }, [isIndexLoaded, query]);

  // Global keyboard shortcut (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const open = useCallback(() => {
    setIsOpen(true);
    setQuery('');
    setResults([]);
    setSelectedIndex(0);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setResults([]);
    setSelectedIndex(0);
  }, []);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }, [isOpen, open, close]);

  const value: SearchContextValue = {
    isOpen,
    open,
    close,
    toggle,
    query,
    setQuery: handleQueryChange,
    results,
    isLoading,
    isIndexLoaded,
    selectedIndex,
    setSelectedIndex,
  };

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
}
