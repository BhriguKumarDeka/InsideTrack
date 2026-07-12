'use client';

import React, { useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FinancialAnalysis({ financialData, financialAnalysis }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!financialData) return null;

  const {
    marketCap,
    peRatio,
    eps,
    dividendYield,
    profitMargin,
    revenueTTM,
    fiftyTwoWeekHigh,
    fiftyTwoWeekLow
  } = financialData;

  const score = financialAnalysis?.healthScore || 50;
  const summary = financialAnalysis?.summary || "No commentary available.";
  const oneSentenceSummary = summary.split('.')[0] + '.';

  return (
    <div className="layered-card p-6 flex flex-col gap-4 text-left transition-all">
      {/* Header Summary (Always Visible) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/30">
          <BarChart3 size={12} />
          <span>Financial Health</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider bg-white/[0.04] text-white/60 px-2 py-0.5 rounded font-mono">
          Score: {score}/100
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
        <span>{isOpen ? 'Hide Breakdown' : 'View Breakdown'}</span>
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
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-white/[0.02]">
              {[
                { label: 'Market Cap', val: marketCap },
                { label: 'P/E Ratio', val: peRatio ? peRatio.toFixed(1) : 'N/A' },
                { label: 'EPS', val: eps ? `$${eps.toFixed(2)}` : 'N/A' },
                { label: 'Dividend Yield', val: dividendYield ? `${dividendYield.toFixed(2)}%` : '0.00%' },
                { label: 'Net Profit Margin', val: profitMargin ? `${profitMargin.toFixed(1)}%` : 'N/A' },
                { label: 'Revenue TTM', val: revenueTTM },
                { label: '52W High', val: fiftyTwoWeekHigh ? `$${fiftyTwoWeekHigh.toFixed(1)}` : 'N/A' },
                { label: '52W Low', val: fiftyTwoWeekLow ? `$${fiftyTwoWeekLow.toFixed(1)}` : 'N/A' },
              ].map((m, i) => (
                <div key={i} className="bg-white/[0.015] border border-white/[0.005] p-2.5 rounded-lg flex flex-col gap-0.5 hover:bg-white/[0.03] transition-all">
                  <span className="text-[8px] uppercase tracking-wider text-white/30">{m.label}</span>
                  <span className="font-mono font-bold text-xs text-white">{m.val || 'N/A'}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-4 bg-white/[0.015] p-3 rounded-lg border-l border-white/20">
              <span className="text-[8px] uppercase tracking-widest text-white/30 block mb-1">Analyst Notes</span>
              <p className="text-xs text-white/50 leading-relaxed">{summary}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
