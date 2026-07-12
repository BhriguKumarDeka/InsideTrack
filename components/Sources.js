'use client';

import React, { useState } from 'react';
import { Link2, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Sources({ sources }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div className="pt-4 border-t border-dashed border-white/[0.04] text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/35 hover:text-white/80 transition-all font-bold"
      >
        <span>Sources & Citations ({sources.length})</span>
        {isOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
      </button>

      {/* Expandable Sources Pills */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-1.5 mt-3">
              {sources.map((src, i) => (
                <a
                  key={i}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] bg-white/[0.02] border border-white/[0.015] hover:bg-white/[0.05] hover:border-white/20 text-white/60 px-3 py-1 rounded-full transition-all flex items-center gap-1"
                >
                  <Link2 size={10} className="text-white/30" />
                  <span>{src.name}</span>
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
