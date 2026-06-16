'use client';

import React, { useState, useCallback, useRef } from 'react';
import { SearchResult } from '@/lib/types';

interface SearchBarProps {
  onSearch: (query: string) => void;
  results?: SearchResult[];
  isLoading?: boolean;
  onSelectResult?: (result: SearchResult) => void;
}

export function SearchBar({
  onSearch,
  results = [],
  isLoading = false,
  onSelectResult,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = useCallback((value: string) => {
    setQuery(value);
    if (value.trim().length > 2) {
      onSearch(value);
      setShowResults(true);
    } else {
      setShowResults(false);
    }
  }, [onSearch]);

  const handleSelectResult = useCallback((result: SearchResult) => {
    onSelectResult?.(result);
    setQuery('');
    setShowResults(false);
  }, [onSelectResult]);

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          placeholder="🔍 Search files and folders..."
          value={query}
          onChange={e => handleInputChange(e.target.value)}
          onFocus={() => query.trim().length > 2 && setShowResults(true)}
          className="w-full px-4 py-2 pl-10 border rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {showResults && (query.trim().length > 2) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          {isLoading && (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
              Searching...
            </div>
          )}

          {!isLoading && results.length > 0 && (
            <ul className="divide-y dark:divide-gray-700">
              {results.map(result => (
                <li key={result.id}>
                  <button
                    onClick={() => handleSelectResult(result)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-3"
                  >
                    <span className="text-xl">
                      {result.type === 'file' ? '📄' : '📁'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {result.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {result.type === 'file' ? 'File' : 'Folder'}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400">
                      {(result.relevanceScore * 100).toFixed(0)}%
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {!isLoading && results.length === 0 && query.trim().length > 2 && (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm">
              No results found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
