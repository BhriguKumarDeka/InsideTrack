'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SearchBar from '@/components/SearchBar';
import BarrelRollStatus from '@/components/BarrelRollStatus';
import VerdictHero from '@/components/VerdictHero';
import KeyFactors from '@/components/KeyFactors';
import FinancialAnalysis from '@/components/FinancialAnalysis';
import NewsAnalysis from '@/components/NewsAnalysis';
import RiskAssessment from '@/components/RiskAssessment';
import ExecutiveReport from '@/components/ExecutiveReport';
import Sources from '@/components/Sources';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState('');
  const [error, setError] = useState(null);
  const [analysisState, setAnalysisState] = useState(null);
  const [isDocked, setIsDocked] = useState(false);
  const [history, setHistory] = useState([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('ticker_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Failed to load search history.");
    }
  }, []);

  const handleAnalyze = async (companyName) => {
    setLoading(true);
    setError(null);
    setCurrentStep('');
    setAnalysisState(null);
    setIsDocked(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to start analysis.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop();

        for (const part of parts) {
          if (!part.trim()) continue;

          const lines = part.split('\n');
          let event = '';
          let dataStr = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) event = line.substring(7).trim();
            else if (line.startsWith('data: ')) dataStr = line.substring(6).trim();
          }

          if (event && dataStr) {
            const data = JSON.parse(dataStr);

            if (event === 'step') {
              const { step, status, data: stepData } = data;
              setCurrentStep(`${step}:${status}`);

              if (stepData) {
                setAnalysisState((prev) => {
                  const base = prev || {};
                  let mergedFinancials = base.financialData || {};
                  if (stepData.financialData) {
                    mergedFinancials = { ...mergedFinancials, ...stepData.financialData };
                  }
                  let mergedSources = base.sources || [];
                  if (stepData.sources) {
                    const all = [...mergedSources, ...stepData.sources];
                    const seen = new Set();
                    mergedSources = all.filter(s => {
                      if (!s?.url) return false;
                      const dup = seen.has(s.url);
                      seen.add(s.url);
                      return !dup;
                    });
                  }
                  return {
                    ...base,
                    ...stepData,
                    financialData: mergedFinancials,
                    sources: mergedSources,
                  };
                });
              }
            } else if (event === 'error') {
              throw new Error(data.message || 'Analysis error.');
            } else if (event === 'done') {
              const final = data.finalState;
              setAnalysisState(final);
              setCurrentStep('pipeline:complete');
              setLoading(false);

              // Update history search log
              if (final?.tickerSymbol) {
                const sym = final.tickerSymbol.toUpperCase();
                setHistory(prev => {
                  const next = [sym, ...prev.filter(x => x !== sym)].slice(0, 5);
                  localStorage.setItem('ticker_history', JSON.stringify(next));
                  return next;
                });
              }
              return;
            }
          }
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
      setLoading(false);
      setCurrentStep(prev => {
        const step = prev ? prev.split(':')[0] : 'validateCompany';
        return `${step}:failed`;
      });
    }
  };

  const handleReset = () => {
    setIsDocked(false);
    setAnalysisState(null);
    setCurrentStep('');
    setError(null);
    setLoading(false);
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 pb-16">
      <SearchBar onSubmit={handleAnalyze} loading={loading} isDocked={isDocked} />

      {/* History log block */}
      {!loading && !analysisState && history.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 -mt-4 mb-8">
          <span className="text-[10px] text-white/30 font-bold uppercase tracking-wider">Recent:</span>
          {history.map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => handleAnalyze(sym)}
              className="text-[10px] font-mono font-bold bg-white/[0.02] border border-white/[0.015] hover:bg-white/[0.05] hover:text-white text-white/50 px-2 py-0.5 rounded transition-all"
            >
              {sym}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {(loading || analysisState || error) && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex flex-col gap-6"
          >
            {/* Pipeline Progress */}
            <BarrelRollStatus currentStep={currentStep} />

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl p-5 text-xs font-sans font-medium flex flex-col gap-4 text-left"
              >
                <div className="leading-relaxed">
                  <strong>Error:</strong> {error}
                </div>

                {/* Don Norman Principles: Suggested alternative redirect action */}
                {analysisState?.suggestedAlternative && (
                  <div className="bg-white/[0.015] p-4 rounded-xl flex flex-col gap-2 border border-white/[0.005] text-white">
                    <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">Suggested Alternative</span>
                    <p className="text-xs text-white/70">
                      Did you mean to search for the parent publicly-traded corporation: <strong>{analysisState.suggestedAlternative.fullName} ({analysisState.suggestedAlternative.tickerSymbol})</strong>?
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAnalyze(analysisState.suggestedAlternative.tickerSymbol)}
                      className="bg-gradient-to-r from-[#22c55e] to-[#84cc16] text-[#09090b] font-bold text-[10px] uppercase tracking-wider py-2 px-4 rounded-lg self-start hover:brightness-110 active:scale-98 transition-all"
                    >
                      Search {analysisState.suggestedAlternative.tickerSymbol} instead →
                    </button>
                  </div>
                )}

                {/* Emergency Escape Hatch / Reset */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="bg-white/[0.05] hover:bg-white/[0.1] text-white font-bold text-[10px] uppercase tracking-wider py-2 px-4 rounded-lg transition-all"
                  >
                    Try another company
                  </button>
                </div>
              </motion.div>
            )}

            {/* Results Dashboard */}
            {analysisState && analysisState.isValidCompany && (
              <div className="flex flex-col gap-5">
                {/* Verdict Hero — Company + Score + Badge */}
                {analysisState.recommendation?.decision && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05, duration: 0.3 }}
                  >
                    <VerdictHero
                      companyFullName={analysisState.companyFullName}
                      tickerSymbol={analysisState.tickerSymbol}
                      exchange={analysisState.exchange}
                      financialData={analysisState.financialData}
                      recommendation={analysisState.recommendation}
                      financialAnalysis={analysisState.financialAnalysis}
                      risksInfo={analysisState.risks}
                    />
                  </motion.div>
                )}

                {/* Key Factors / Thesis */}
                {analysisState.recommendation?.reasoning && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.3 }}
                  >
                    <KeyFactors
                      decision={analysisState.recommendation.decision}
                      keyFactors={analysisState.recommendation.keyFactors}
                      reasoning={analysisState.recommendation.reasoning}
                      risksList={analysisState.risks?.risks}
                    />
                  </motion.div>
                )}

                {/* Financial + News Side by Side */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.3 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-5"
                >
                  <FinancialAnalysis
                    financialData={analysisState.financialData}
                    financialAnalysis={analysisState.financialAnalysis}
                  />
                  <NewsAnalysis
                    newsArticles={analysisState.newsArticles}
                    newsSentiment={analysisState.newsSentiment}
                  />
                </motion.div>

                {/* Risk Assessment */}
                {analysisState.risks && Object.keys(analysisState.risks).length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.3 }}
                  >
                    <RiskAssessment risksInfo={analysisState.risks} />
                  </motion.div>
                )}

                {/* Executive Report */}
                {analysisState.executiveReport && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.3 }}
                  >
                    <ExecutiveReport reportText={analysisState.executiveReport} />
                  </motion.div>
                )}

                {/* Sources */}
                {analysisState.sources && analysisState.sources.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.3 }}
                  >
                    <Sources sources={analysisState.sources} />
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
