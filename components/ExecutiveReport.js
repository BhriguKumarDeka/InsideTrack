'use client';

import React, { useState } from 'react';
import { ScrollText, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function renderSimpleMarkdown(markdownText) {
  if (!markdownText) return null;

  const lines = markdownText.split('\n');
  let currentList = [];
  const elements = [];

  const flushList = (key) => {
    if (currentList.length > 0) {
      elements.push(<ul key={`list-${key}`} className="list-disc pl-4 mb-3 text-[11px] text-white/50 space-y-1">{...currentList}</ul>);
      currentList = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    if (trimmed.startsWith('## ')) {
      flushList(idx);
      elements.push(<h2 key={idx} className="text-xs font-bold text-white uppercase tracking-wider mt-4 mb-2 border-b border-white/[0.04] pb-1">{trimmed.substring(3)}</h2>);
    } else if (trimmed.startsWith('### ')) {
      flushList(idx);
      elements.push(<h3 key={idx} className="text-[10px] font-bold text-white/80 uppercase tracking-wide mt-3 mb-1">{trimmed.substring(4)}</h3>);
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      currentList.push(<li key={idx}>{trimmed.substring(2)}</li>);
    } else if (trimmed === '') {
      flushList(idx);
    } else {
      flushList(idx);
      let content = trimmed;
      if (content.startsWith('**') && content.endsWith('**')) {
        content = <strong>{content.substring(2, content.length - 2)}</strong>;
      }
      elements.push(<p key={idx} className="text-[11px] text-white/50 leading-relaxed mb-3">{content}</p>);
    }
  });

  flushList('final');
  return elements;
}

export default function ExecutiveReport({ reportText }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!reportText) return null;

  // Simple paragraph counter
  const paragraphCount = reportText.split('\n').filter(l => l.trim() !== '' && !l.startsWith('#') && !l.startsWith('-')).length || 3;

  return (
    <div className="layered-card p-6 flex flex-col gap-4 text-left transition-all">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/30">
          <ScrollText size={12} />
          <span>Detailed Research Dossier</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider bg-white/[0.04] text-white/60 px-2 py-0.5 rounded font-mono">
          Report ({paragraphCount} paragraphs)
        </span>
      </div>

      <div>
        <p className="text-sm text-white/80 leading-relaxed font-sans font-medium">
          Comprehensive, Bloomberg-quality deep-dive research briefing on operational capabilities, financials, and sentiment indicators.
        </p>
      </div>

      {/* Accordion trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-white/40 hover:text-white/80 transition-all font-bold mt-1 self-start"
      >
        <span>{isOpen ? 'Close Dossier' : 'Open Dossier'}</span>
        {isOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
      </button>

      {/* Expandable Briefing */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-white/[0.02] prose prose-invert max-w-none">
              {renderSimpleMarkdown(reportText)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
