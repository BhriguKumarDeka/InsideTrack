'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

const STAGE_LABELS = {
  'validateCompany': 'Validating stock ticker...',
  'researchCompany': 'Gathering corporate database profile...',
  'fetchFinancials': 'Scanning balance sheets...',
  'fetchNews': 'Retrieving market coverage news...',
  'analyzeFinancials': 'Evaluating valuation health...',
  'analyzeNewsSentiment': 'Computing market sentiment ratios...',
  'identifyRisks': 'Pinpointing operational vulnerabilities...',
  'generateRecommendation': 'Formulating investment decision...',
  'generateReport': 'Compiling research dossier...',
};

export default function BarrelRollStatus({ currentStep }) {
  if (!currentStep || currentStep.endsWith(':success') || currentStep === 'pipeline:complete') {
    return null;
  }

  const stepClean = currentStep.split(':')[0];
  const label = STAGE_LABELS[stepClean] || 'Processing research pipeline...';

  return (
    <div className="w-full flex items-center justify-center gap-3 py-4 bg-[#121214]/50 border border-white/[0.02] rounded-2xl mb-6 mt-2">
      {/* Loading Spin indicator */}
      <span className="w-3.5 h-3.5 border-2 border-white/10 border-t-[#22c55e] rounded-full animate-spin"></span>
      
      {/* Viewport for slot machine slide */}
      <div className="relative h-5 overflow-hidden w-[260px] sm:w-[320px] text-left">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={stepClean}
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -15, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="absolute left-0 text-xs text-white/50 font-sans font-bold uppercase tracking-wider block"
          >
            {label}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
