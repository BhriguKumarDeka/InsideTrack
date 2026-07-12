'use client';

import React, { useState } from 'react';
import { Newspaper, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function NewsAnalysis({ newsArticles, newsSentiment }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!newsSentiment) return null;

  const {
    overallSentiment,
    sentimentScore,
    positiveCount,
    negativeCount,
    neutralCount,
    summary
  } = newsSentiment;

  const total = (positiveCount || 0) + (neutralCount || 0) + (negativeCount || 0) || 1;
  const pctPositive = ((positiveCount || 0) / total) * 100;
  const pctNeutral = ((neutralCount || 0) / total) * 100;
  const pctNegative = ((negativeCount || 0) / total) * 100;

  const articlesCount = newsArticles?.length || 0;
  const oneSentenceSummary = summary ? (summary.split('.')[0] + '.') : "Review market coverage and sentiment details.";

  return (
    <div className="layered-card p-6 flex flex-col gap-4 text-left transition-all">
      {/* Header Summary (Always Visible) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/30">
          <Newspaper size={12} />
          <span>Market Sentiment</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider bg-white/[0.04] text-white/60 px-2 py-0.5 rounded font-mono">
          {overallSentiment} ({articlesCount} Articles)
        </span>
      </div>

      <div>
        <p className="text-sm text-white/80 leading-relaxed font-sans font-medium">
          {oneSentenceSummary}
        </p>
      </div>

      {/* Accordion trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-white/40 hover:text-white/80 transition-all font-bold mt-1 self-start"
      >
        <span>{isOpen ? 'Hide Coverage' : 'View Coverage'}</span>
        {isOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
      </button>

      {/* Expandable Evidence Grid (Zoom 2) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            {/* Sentiment Bar */}
            <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-white/[0.02]">
              <div className="h-1.5 w-full bg-white/[0.04] rounded-full overflow-hidden flex">
                <div className="h-full bg-gradient-to-r from-[#22c55e] to-[#84cc16]" style={{ width: `${pctPositive}%` }}></div>
                <div className="h-full bg-white/20" style={{ width: `${pctNeutral}%` }}></div>
                <div className="h-full bg-white/5" style={{ width: `${pctNegative}%` }}></div>
              </div>
              <div className="flex items-center gap-4 text-[8px] uppercase tracking-wider text-white/45">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]"></span>
                  <span>Pos ({positiveCount})</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
                  <span>Neu ({neutralCount})</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/5"></span>
                  <span>Neg ({negativeCount})</span>
                </div>
              </div>
            </div>

            {/* Articles List */}
            {newsArticles && newsArticles.length > 0 && (
              <div className="flex flex-col gap-2 mt-4">
                <span className="text-[8px] uppercase tracking-widest text-white/30 block mb-1">Featured Headlines</span>
                <div className="flex flex-col gap-2">
                  {newsArticles.slice(0, 3).map((art) => (
                    <a
                      key={art.id}
                      href={art.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white/[0.015] border border-white/[0.005] p-2.5 rounded-lg flex flex-col gap-0.5 hover:bg-white/[0.03] transition-all"
                    >
                      <div className="text-xs font-sans font-bold text-white/90 hover:text-white leading-tight">
                        {art.title}
                      </div>
                      <div className="flex items-center gap-2 text-[9px] text-white/30 mt-0.5">
                        <span className="text-gradient bg-gradient-to-r from-[#22c55e] to-[#84cc16] bg-clip-text text-transparent font-medium">
                          {art.source}
                        </span>
                        <span>•</span>
                        <span>{art.date}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
