import React from 'react';
import { ArrowUpRight, ArrowDownRight, ShieldCheck, AlertTriangle, Scale } from 'lucide-react';

export default function VerdictHero({ companyFullName, tickerSymbol, exchange, financialData, recommendation, financialAnalysis, risksInfo }) {
  if (!companyFullName) return null;

  const price = financialData?.price || 0;
  const change = financialData?.change || 0;
  const changePercent = financialData?.changePercent || "0.00%";
  const isUp = change >= 0;

  const decision = recommendation?.decision || "PASS";
  const isInvest = decision.toUpperCase() === 'INVEST';
  const confidence = recommendation?.confidenceScore || 0;
  
  const healthScore = financialAnalysis?.healthScore || 50;
  const riskLevel = risksInfo?.overallRiskLevel || "Medium";
  const oneSentenceSummary = recommendation?.reasoning?.split('.')[0] + '.' || "Review algorithmic thesis below.";

  const strengthCount = recommendation?.keyFactors?.length || 0;
  const threatCount = risksInfo?.risks?.length || 0;

  return (
    <div className="layered-card p-6 flex flex-col gap-6 text-left mb-6">
      {/* Brand Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/[0.04] flex items-center justify-center font-bold text-xs text-white/80">
            {tickerSymbol ? tickerSymbol.substring(0, 2) : 'AI'}
          </div>
          <div>
            <h2 className="font-sans font-bold text-lg text-white flex items-center gap-1.5 leading-none">
              <span>{companyFullName}</span>
              {tickerSymbol && (
                <span className="text-[10px] font-mono bg-white/[0.05] text-white/50 px-2 py-0.5 rounded font-normal">
                  {tickerSymbol}
                </span>
              )}
            </h2>
            {exchange && (
              <span className="text-[10px] text-white/30 uppercase tracking-widest mt-1 block">
                {exchange} Listing
              </span>
            )}
          </div>
        </div>

        {/* Big Price Highlight */}
        <div className="flex items-baseline gap-1.5 sm:text-right">
          <span className="text-white/30 text-[9px] uppercase tracking-wider block mr-1 sm:hidden">Last Quote</span>
          <span className="font-mono font-bold text-xl text-white">${price.toFixed(2)}</span>
          <span className={`font-mono text-xs flex items-center font-semibold ${isUp ? 'text-[#22c55e]' : 'text-red-500'}`}>
            {isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(change).toFixed(2)} ({changePercent})
          </span>
        </div>
      </div>

      <hr className="border-white/[0.03] w-full" />

      {/* One-Sentence Narrative Summary */}
      <div className="max-w-2xl">
        <p className="text-base text-white/80 leading-relaxed font-medium">
          {oneSentenceSummary}
        </p>
      </div>

      {/* Grid containing Verdict, Confidence, Health, and Risk level */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white/[0.01] border border-white/[0.005] p-4 rounded-2xl">
        <div>
          <span className="text-[8px] uppercase tracking-widest text-white/30 block mb-1">AI Verdict</span>
          <span className={`text-lg font-black tracking-tight bg-gradient-to-r ${isInvest ? 'from-[#22c55e] to-[#84cc16]' : 'from-red-500 to-rose-600'} bg-clip-text text-transparent`}>
            {decision}
          </span>
        </div>
        <div>
          <span className="text-[8px] uppercase tracking-widest text-white/30 block mb-1">Conviction</span>
          <span className="font-mono font-bold text-lg text-white">{confidence}%</span>
        </div>
        <div>
          <span className="text-[8px] uppercase tracking-widest text-white/30 block mb-1">Health score</span>
          <span className="font-mono font-bold text-lg text-white">{healthScore}/100</span>
        </div>
        <div>
          <span className="text-[8px] uppercase tracking-widest text-white/30 block mb-1">Risk Profile</span>
          <span className="font-mono font-bold text-lg text-white">{riskLevel}</span>
        </div>
      </div>

      {/* Teaser Indicators - Layer 2 preview */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] bg-white/[0.03] text-white/60 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-bold uppercase tracking-wider">
          <ShieldCheck size={12} className="text-[#22c55e]" />
          {strengthCount} strengths
        </span>
        <span className="text-[10px] bg-white/[0.03] text-white/60 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-bold uppercase tracking-wider">
          <AlertTriangle size={12} className="text-red-500" />
          {threatCount} risks
        </span>
      </div>

      {/* Investment Advisory Thoughts block - keeps user grounded */}
      <div className="bg-white/[0.015] p-4 rounded-xl flex items-start gap-3 border border-white/[0.005]">
        <Scale size={16} className="text-white/30 mt-0.5 flex-shrink-0" />
        <div className="flex flex-col gap-0.5">
          <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">Investment Advisory Note</span>
          <p className="text-[11px] text-white/40 leading-relaxed">
            Algorithmic research reports summarize public financial filings and media sentiment. Ratings are advisory and do not constitute professional portfolio brokerage or financial advice. Ensure proper position sizing and capital diversification before investing.
          </p>
        </div>
      </div>
    </div>
  );
}
