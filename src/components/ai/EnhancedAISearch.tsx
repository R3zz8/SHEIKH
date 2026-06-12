'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Search, X, Sparkles, TrendingUp, Brain, Zap } from 'lucide-react';
import type { ProductsWithImages } from '@/types';
import { formatPrice, convertCurrency } from '@/lib/currency';
import { useCurrencySafe } from '@/providers/CurrencyProvider';

interface EnhancedSearchResult {
  product: ProductsWithImages;
  score: number;
  highlights: string[];
  matchedFields: string[];
  semanticScore: number;
  keywordScore: number;
  typoTolerance: number;
  confidence: number;
  explanation?: string;
}

interface SearchSuggestion {
  text: string;
  type: 'product' | 'category' | 'brand' | 'query' | 'typo_correction';
  count?: number;
  confidence?: number;
  originalText?: string;
}

interface EnhancedAISearchProps {
  onResultClick?: (product: ProductsWithImages) => void;
  placeholder?: string;
  className?: string;
}

export default function EnhancedAISearch({ 
  onResultClick, 
  placeholder = "Search with AI intelligence...",
  className = ""
}: EnhancedAISearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<EnhancedSearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [total, setTotal] = useState(0);
  const [searchMetadata, setSearchMetadata] = useState<any>(null);
  
  const { currency } = useCurrencySafe();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Debounced search
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setSuggestions([]);
      setTotal(0);
      setSearchMetadata(null);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: searchQuery,
        sortBy: 'relevance',
        limit: '20',
        includeTypos: 'true',
        semanticWeight: '0.6',
        keywordWeight: '0.4',
      });

      const response = await fetch(`/api/enhanced-search?${params}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data.results || []);
        setSuggestions(data.suggestions || []);
        setTotal(data.total || 0);
        setSearchMetadata(data.searchMetadata || null);
      }
    } catch (error) {
      console.error('Enhanced search error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle input change with debouncing
  const handleInputChange = (value: string) => {
    setQuery(value);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(() => {
      performSearch(value);
    }, 300);
  };

  // Apply search when query changes via debounce (handled in handleInputChange)
  // or initial mount if needed.

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    performSearch(suggestion.text);
    setShowResults(true);
  };

  // Handle result click
  const handleResultClick = (product: ProductsWithImages) => {
    if (onResultClick) {
      onResultClick(product);
    }
    setShowResults(false);
  };


  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const getMatchTypeIcon = (matchedFields: string[]) => {
    if (matchedFields.includes('semantic')) return <Brain className="w-3 h-3 text-[#ff060a]" />;
    if (matchedFields.includes('typo_correction')) return <Zap className="w-3 h-3 text-[#ff060a]" />;
    if (matchedFields.includes('synonym')) return <Sparkles className="w-3 h-3 text-[#ff060a]" />;
    return <Search className="w-3 h-3 text-gray-500" />;
  };

  const getMatchTypeLabel = (matchedFields: string[]) => {
    if (matchedFields.includes('semantic')) return 'AI Match';
    if (matchedFields.includes('typo_correction')) return 'Typo Fixed';
    if (matchedFields.includes('synonym')) return 'Synonym';
    return 'Exact Match';
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Brain className="h-5 w-5 text-[#ff060a]" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setShowResults(true)}
          placeholder={placeholder}
          className="block w-full pl-10 pr-20 py-3 border border-white/10 rounded-sm leading-5 bg-black/40 backdrop-blur-md text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#ff060a]/50 focus:border-[#ff060a]/50 transition-all duration-300 uppercase text-xs font-bold tracking-widest"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-2">
          {loading && (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#ff060a]"></div>
          )}
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setResults([]);
                setSuggestions([]);
                setShowResults(false);
                setSearchMetadata(null);
              }}
              className="ml-2 p-1 rounded-full hover:bg-gray-100"
            >
              <X className="h-4 w-4 text-gray-400" />
            </button>
          )}
        </div>
      </div>


      {/* Search Results */}
      <AnimatePresence>
        {showResults && (results.length > 0 || suggestions.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[#050505]/95 backdrop-blur-2xl border border-[#ff060a]/20 rounded-sm shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 max-h-96 overflow-y-auto"
          >
            {/* Search Metadata */}
            {searchMetadata && (
              <div className="p-3 border-b border-white/5 bg-white/5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  <span>AI ENHANCED SCANNER</span>
                  <span>TIME: {new Date(searchMetadata.searchTime).toLocaleTimeString()}</span>
                </div>
              </div>
            )}

            {/* Suggestions */}
            {suggestions.length > 0 && query && (
              <div className="p-3 border-b border-white/5">
                <h4 className="text-[10px] font-black uppercase tracking-tighter text-[#ff060a] mb-2">AI Suggestions</h4>
                <div className="space-y-1">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full text-left px-3 py-2 text-xs font-bold uppercase tracking-tighter text-gray-400 hover:bg-[#ff060a]/10 hover:text-white rounded-sm flex items-center gap-2 transition-all"
                    >
                      {suggestion.type === 'typo_correction' ? (
                        <Zap className="w-4 h-4 text-[#ff060a]" />
                      ) : (
                        <Search className="w-4 h-4 text-gray-400" />
                      )}
                      <span className="flex-1">
                        {suggestion.text}
                        {suggestion.originalText && (
                          <span className="text-gray-400"> (from "{suggestion.originalText}")</span>
                        )}
                      </span>
                      {suggestion.confidence && (
                        <span className="text-xs text-gray-400">
                          {Math.round(suggestion.confidence * 100)}%
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Results */}
            {results.length > 0 && (
              <div className="p-3">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-[10px] font-black uppercase tracking-tighter text-[#ff060a]">
                    {total} Matches Detected
                  </h4>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-gray-500">
                    <TrendingUp className="w-3 h-3" />
                    <span className="uppercase">Relevance</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {results.slice(0, 5).map((result, index) => (
                    <motion.div
                      key={result.product.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handleResultClick(result.product)}
                      className="cursor-pointer p-3 border border-white/5 rounded-sm hover:border-[#ff060a]/30 hover:bg-[#ff060a]/5 transition-all duration-300"
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative w-12 h-12 rounded-sm overflow-hidden bg-white/5 flex-shrink-0">
                          {result.product.images && result.product.images.length > 0 ? (
                            <Image
                              src={result.product.images[0]?.image || '/noImage.jpg'}
                              alt={result.product.name}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-gray-400 text-xs">No Image</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="text-xs font-bold text-white uppercase tracking-tighter truncate">
                              {result.product.name}
                            </h5>
                            {getMatchTypeIcon(result.matchedFields)}
                            <span className="text-[10px] font-bold text-[#ff060a] uppercase tracking-tighter">
                              {getMatchTypeLabel(result.matchedFields)}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter mb-1">
                            {result.product.category}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-white">
                              {formatPrice(
                                convertCurrency(result.product.basePrice, 'EUR', currency),
                                currency
                              )}
                            </span>
                            {result.highlights.length > 0 && (
                              <span className="text-xs text-gray-400">
                                Matches: {result.highlights.slice(0, 2).join(', ')}
                              </span>
                            )}
                          </div>
                          {result.explanation && (
                            <p className="text-xs text-[#ff060a]/80 mt-1">
                              {result.explanation}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex flex-col items-end">
                          <div className="text-xs text-gray-400">
                            {Math.round(result.score * 100)}% match
                          </div>
                          <div className="text-xs text-[#ff060a]">
                            AI: {Math.round(result.confidence * 100)}%
                          </div>
                          {result.typoTolerance < 1 && (
                            <div className="text-xs text-[#ff060a]/60">
                              Typo: {Math.round(result.typoTolerance * 100)}%
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                {results.length > 5 && (
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <button className="w-full text-center text-[10px] font-bold uppercase tracking-widest text-[#ff060a] hover:text-[#ff060a]/80 transition-colors">
                      View all {total} results
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* No Results */}
            {results.length === 0 && suggestions.length === 0 && query && !loading && (
              <div className="p-6 text-center">
                <Brain className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No results found for "{query}"</p>
                <p className="text-xs text-gray-400 mt-1">Try different keywords, check spelling, or adjust AI settings</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
