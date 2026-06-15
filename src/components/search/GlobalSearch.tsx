'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';
import { stripHtmlTags } from '@/lib/seo/sanitize';

interface SearchResult {
  id: string;
  title: string;
  type: 'product' | 'article' | 'category';
  url: string;
  description?: string;
  image?: string;
}

interface GlobalSearchProps {
  className?: string;
  placeholder?: string;
}

export default function GlobalSearch({ 
  className = '', 
  placeholder = 'Search Assets, Markets, Analytics...'
}: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const debouncedQuery = useDebounce(query, 300);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Search function
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data.results || []);
      }
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    if (debouncedQuery) {
      performSearch(debouncedQuery);
    } else {
      setResults([]);
    }
  }, [debouncedQuery, performSearch]);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setIsOpen(value.length > 0);
    setSelectedIndex(-1);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < results.length && results[selectedIndex]) {
          handleResultClick(results[selectedIndex]);
        } else if (query.trim()) {
          router.push(`/search?q=${encodeURIComponent(query)}`);
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const handleResultClick = (result: SearchResult) => {
    router.push(result.url);
    setIsOpen(false);
    setQuery('');
    setSelectedIndex(-1);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (resultsRef.current && !resultsRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={cn('relative w-full max-w-2xl mx-auto px-4 md:px-0', className)} ref={resultsRef}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-[#ff060a]/50" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-4 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-2xl focus:ring-1 focus:ring-[#ff060a]/50 focus:border-[#ff060a]/50 text-white text-sm font-bold uppercase tracking-widest placeholder:text-gray-500 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
          autoComplete="off"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-4 flex items-center"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 text-[#ff060a] animate-spin" />
            ) : (
              <X className="h-5 w-5 text-gray-500 hover:text-white transition-colors" />
            )}
          </button>
        )}
        {/* Cinematic glow underneath input */}
        <div className="absolute -bottom-1 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-[#ff060a]/30 to-transparent opacity-50" />
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-4 right-4 mt-2 bg-[#0a0a0a]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-[60] max-h-96 overflow-y-auto">
          {results.length > 0 ? (
            <div className="py-2">
              {results.map((result, index) => (
                <button
                  key={`${result.type}-${result.id}`}
                  onClick={() => handleResultClick(result)}
                  className={cn(
                    'w-full px-4 py-4 text-left hover:bg-white/5 transition-all flex items-center space-x-4 border-b border-white/5 last:border-0',
                    selectedIndex === index && 'bg-[#ff060a]/10 border-r-2 border-[#ff060a]'
                  )}
                >
                  {result.image && (
                    <img
                      src={result.image}
                      alt={result.title}
                      className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-white/10"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-black text-white uppercase tracking-tighter truncate">
                        {result.title}
                      </span>
                      <span className="text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded border border-[#ff060a]/30 text-[#ff060a] bg-[#ff060a]/5">
                        {result.type}
                      </span>
                    </div>
                    {result.description && (
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest line-clamp-1">
                        {stripHtmlTags(result.description)}
                      </p>
                    )}
                  </div>
                </button>
              ))}
              <button
                onClick={() => {
                  router.push(`/search?q=${encodeURIComponent(query)}`);
                  setIsOpen(false);
                }}
                className="w-full py-4 text-center text-[10px] text-[#ff060a] font-black uppercase tracking-[0.3em] hover:bg-white/5 transition-colors"
              >
                Execute Global Search for "{query}"
              </button>
            </div>
          ) : query && !isLoading ? (
            <div className="px-4 py-12 text-center">
              <Search className="h-10 w-10 mx-auto mb-4 text-gray-700" />
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">No Assets Found for "{query}"</p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
