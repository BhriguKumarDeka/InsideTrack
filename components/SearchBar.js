'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const SUGGESTIONS = ['Apple', 'Tesla', 'Microsoft', 'NVIDIA', 'Amazon'];

const TICKER_DATABASE = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corporation' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'META', name: 'Meta Platforms Inc.' },
  { symbol: 'NFLX', name: 'Netflix Inc.' },
  { symbol: 'AMD', name: 'Advanced Micro Devices' },
  { symbol: 'INTC', name: 'Intel Corporation' },
  { symbol: 'COIN', name: 'Coinbase Global' },
  { symbol: 'PLTR', name: 'Palantir Technologies' },
];

export default function SearchBar({ onSubmit, loading, isDocked }) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;
    if (inputRef.current) {
      inputRef.current.blur();
    }
    setShowSuggestions(false);
    onSubmit(query.trim());
  };

  const handleTagClick = (tag) => {
    if (loading) return;
    setQuery(tag);
    onSubmit(tag);
  };

  const handleSuggestionClick = (symbol) => {
    setQuery(symbol);
    setShowSuggestions(false);
    if (inputRef.current) {
      inputRef.current.blur();
    }
    onSubmit(symbol);
  };

  const filteredTickers = query.trim() !== ''
    ? TICKER_DATABASE.filter(t => 
        t.symbol.toLowerCase().includes(query.toLowerCase()) || 
        t.name.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div 
      ref={dropdownRef}
      className={`w-full transition-all duration-500 ease-in-out relative ${
        isDocked ? 'py-5 sticky top-[48px] z-40 bg-[#09090b]' : 'flex flex-col items-center justify-center min-h-[50vh] py-12'
      }`}
    >
      <AnimatePresence>
        {!isDocked && (
          <motion.div
            key="hero-text"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-center mb-8 px-4"
          >
            <h1 className="text-4xl sm:text-5xl font-sans font-bold tracking-tight text-white mb-3">
              Analyze any public company
            </h1>
            <p className="text-sm sm:text-base text-white/40 max-w-md mx-auto leading-relaxed">
              Real-time financial evaluation, news sentiment scoring, and automated investment decisions.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`w-full max-w-[560px] mx-auto animated-search-container ${isFocused ? 'focused' : ''}`}>
        <div className="animated-search-container-inner-border"></div>
        <form onSubmit={handleSubmit} className="search-form-inner flex items-center p-2 w-full">
          <div className="flex-1 flex items-center pl-3">
            <span className="text-white/30 mr-2 flex items-center">
              <Search size={16} />
            </span>
            <input
              ref={inputRef}
              type="text"
              className="w-full bg-transparent text-white text-sm outline-none placeholder-white/35 font-sans"
              placeholder="Search ticker or company name..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => {
                setIsFocused(true);
                setShowSuggestions(true);
              }}
              onBlur={() => setIsFocused(false)}
              disabled={loading}
              required
            />
          </div>
          <button
            type="submit"
            className="bg-gradient-to-r from-[#22c55e] to-[#84cc16] text-[#09090b] font-bold text-xs p-2.5 rounded-full hover:brightness-110 active:scale-95 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || !query.trim()}
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-[#09090b]/30 border-t-[#09090b] rounded-full animate-spin"></span>
            ) : (
              <ArrowRight size={16} />
            )}
          </button>
        </form>
      </div>

      {/* Autocomplete Dropdown Panel */}
      <AnimatePresence>
        {showSuggestions && filteredTickers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute left-1/2 -translate-x-1/2 w-full max-w-[560px] bg-[#121214] border border-white/[0.04] rounded-2xl mt-2 overflow-hidden shadow-2xl z-50 p-2 flex flex-col gap-1"
            style={{ top: isDocked ? '72px' : 'calc(100% - 30px)' }}
          >
            <div className="text-[8px] uppercase tracking-widest text-white/30 px-3 py-1.5 font-bold">
              Matching Tickers
            </div>
            {filteredTickers.slice(0, 5).map((item) => (
              <button
                key={item.symbol}
                type="button"
                onClick={() => handleSuggestionClick(item.symbol)}
                className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/[0.03] rounded-xl transition-all text-left group"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-white group-hover:text-[#22c55e] bg-white/[0.02] px-2 py-0.5 rounded border border-white/[0.02]">
                    {item.symbol}
                  </span>
                  <span className="text-xs text-white/70 font-medium">{item.name}</span>
                </div>
                <ArrowRight size={12} className="text-white/20 opacity-0 group-hover:opacity-100 group-hover:text-[#22c55e] transition-all" />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isDocked && (
          <motion.div
            key="pills"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-wrap items-center justify-center gap-2.5 mt-6 px-4"
          >
            <span className="text-xs text-white/30 font-medium">Quick suggestions:</span>
            {SUGGESTIONS.map((tag) => (
              <button
                key={tag}
                type="button"
                className="text-xs bg-white/[0.02] border border-white/[0.015] hover:bg-white/[0.05] hover:text-white text-white/60 px-3.5 py-1.5 rounded-full transition-all font-medium"
                onClick={() => handleTagClick(tag)}
                disabled={loading}
              >
                {tag}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
