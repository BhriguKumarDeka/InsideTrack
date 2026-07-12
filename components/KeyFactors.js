import React from 'react';
import { Check, AlertTriangle } from 'lucide-react';

export default function KeyFactors({ decision, keyFactors, reasoning, risksList }) {
  const isInvest = decision?.toUpperCase() === 'INVEST';
  
  // Get 3-4 key reasons
  const reasons = keyFactors || [];
  // Get 2-3 key risks
  const risks = (risksList || []).map(r => r.title);

  return (
    <div className="layered-card p-6 flex flex-col gap-5 text-left mb-6">
      <div>
        <span className="text-[10px] uppercase tracking-widest text-white/30 block mb-1">Thesis Analysis</span>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Why did the AI choose {decision}?
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Core Drivers (Positive) */}
        <div className="flex flex-col gap-2.5">
          <span className="text-[9px] uppercase tracking-widest text-[#22c55e] font-bold">Strengths & Drivers</span>
          <div className="flex flex-col gap-2">
            {reasons.slice(0, 4).map((reason, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-sm text-white/80">
                <span className="text-[#22c55e] mt-1 flex-shrink-0 bg-[#22c55e]/10 p-0.5 rounded">
                  <Check size={12} />
                </span>
                <span>{reason}</span>
              </div>
            ))}
            {reasons.length === 0 && <span className="text-xs text-white/30">No primary strengths flagged.</span>}
          </div>
        </div>

        {/* Core Flags (Negative) */}
        <div className="flex flex-col gap-2.5">
          <span className="text-[9px] uppercase tracking-widest text-red-500 font-bold">Vulnerabilities & Flags</span>
          <div className="flex flex-col gap-2">
            {risks.slice(0, 3).map((risk, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-sm text-white/80">
                <span className="text-red-500 mt-1 flex-shrink-0 bg-red-500/10 p-0.5 rounded">
                  <AlertTriangle size={12} />
                </span>
                <span>{risk}</span>
              </div>
            ))}
            {risks.length === 0 && <span className="text-xs text-white/30">No negative risks flagged.</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
