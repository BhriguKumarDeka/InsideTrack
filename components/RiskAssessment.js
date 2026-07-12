'use client';

import React, { useState } from 'react';
import { AlertOctagon, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function RiskAssessment({ risksInfo }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!risksInfo) return null;

  const { risks, opportunities, overallRiskLevel } = risksInfo;

  // Generate a dynamic summary sentence of risk profile
  const riskTitleList = (risks || []).map(r => r.title.toLowerCase());
  const riskString = riskTitleList.length > 0 ? riskTitleList.slice(0, 2).join(', ') : 'operational dependencies';
  const oneSentenceSummary = `The company carries a ${overallRiskLevel || 'Medium'} risk profile, with primary exposures to ${riskString}, balanced by robust growth catalyst channels.`;

  return (
    <div className="layered-card p-6 flex flex-col gap-4 text-left transition-all">
      {/* Header Summary (Always Visible) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/30">
          <AlertOctagon size={12} />
          <span>Vulnerability Analysis</span>
        </div>
        {overallRiskLevel && (
          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-bold ${
            overallRiskLevel.toLowerCase() === 'low' ? 'bg-[#22c55e]/10 text-[#22c55e]' :
            overallRiskLevel.toLowerCase() === 'medium' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'
          }`}>
            Risk: {overallRiskLevel}
          </span>
        )}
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
        <span>{isOpen ? 'Hide Matrix' : 'View Matrix'}</span>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/[0.02]">
              {/* Risks */}
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-red-500/80 mb-1">
                  Key Vulnerabilities
                </span>
                <div className="flex flex-col gap-2">
                  {risks && risks.slice(0, 3).map((risk, i) => (
                    <div key={i} className="bg-white/[0.015] border border-white/[0.005] p-2.5 rounded-lg flex flex-col gap-0.5 hover:bg-white/[0.03] transition-all">
                      <span className="text-xs font-bold text-white/90">{risk.title}</span>
                      <span className="text-[11px] text-white/40 leading-relaxed">{risk.description}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Opportunities */}
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#22c55e]/80 mb-1">
                  Growth Catalysts
                </span>
                <div className="flex flex-col gap-2">
                  {opportunities && opportunities.slice(0, 3).map((opp, i) => (
                    <div key={i} className="bg-white/[0.015] border border-white/[0.005] p-2.5 rounded-lg flex flex-col gap-0.5 hover:bg-white/[0.03] transition-all">
                      <span className="text-xs font-bold text-white/90">{opp.title}</span>
                      <span className="text-[11px] text-white/40 leading-relaxed">{opp.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
