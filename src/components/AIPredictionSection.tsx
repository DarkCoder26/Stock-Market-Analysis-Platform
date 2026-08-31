import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.js';
import { AIPrediction } from '../types.js';
import { Cpu, AlertTriangle, ShieldCheck, HelpCircle, Sparkles, TrendingUp, RefreshCcw } from 'lucide-react';

export const AIPredictionSection: React.FC = () => {
  const { selectedStock } = useApp();
  const [prediction, setPrediction] = useState<AIPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Cache prediction reports by stock symbol in-memory to prevent repeated API limits
  const [cache, setCache] = useState<{ [symbol: string]: AIPrediction }>({});

  const fetchAIPrediction = async (symbol: string, bypassCache = false) => {
    if (!bypassCache && cache[symbol]) {
      setPrediction(cache[symbol]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symbol })
      });

      if (!response.ok) {
        throw new Error('Failed to retrieve quantitative forecast.');
      }

      const data: AIPrediction = await response.json();
      setPrediction(data);
      setCache(prev => ({ ...prev, [symbol]: data }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach AI Core');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedStock) {
      fetchAIPrediction(selectedStock.symbol);
    }
  }, [selectedStock]);

  if (!selectedStock) return null;

  return (
    <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-4 sm:p-6 shadow-xl ring-1 ring-zinc-900">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-sans text-sm font-bold text-white">Gemini Quantitative Forecaster</h3>
            <p className="font-mono text-[10px] text-zinc-500">SYSTEM AGENT v3.5-FLASH</p>
          </div>
        </div>

        <button 
          onClick={() => fetchAIPrediction(selectedStock.symbol, true)}
          disabled={loading}
          className="rounded-lg border border-zinc-800 bg-black/30 p-2 text-zinc-400 hover:text-white hover:border-zinc-700 disabled:opacity-50 transition-all cursor-pointer"
          title="Recalculate AI Forecast"
        >
          <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* SKELETON LOADING STATE */}
      {loading && (
        <div className="space-y-4 animate-pulse">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="h-24 rounded-xl bg-zinc-900/50" />
            <div className="h-24 rounded-xl bg-zinc-900/50" />
            <div className="h-24 rounded-xl bg-zinc-900/50" />
          </div>
          <div className="h-3 w-3/4 rounded bg-zinc-900/50" />
          <div className="space-y-2">
            <div className="h-4 w-full rounded bg-zinc-900/50" />
            <div className="h-4 w-full rounded bg-zinc-900/50" />
          </div>
          <div className="h-24 rounded-xl bg-zinc-900/50" />
        </div>
      )}

      {/* ERROR MESSAGE GRACEFUL */}
      {error && !loading && (
        <div className="rounded-xl border border-rose-950 bg-rose-500/5 p-4 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-500 mb-2" />
          <p className="font-sans text-xs font-semibold text-rose-400">AI Connection Error</p>
          <p className="mt-1 font-sans text-xs text-zinc-500">{error}</p>
          <button 
            onClick={() => fetchAIPrediction(selectedStock.symbol, true)}
            className="mt-3 rounded-lg bg-rose-500/10 px-3 py-1.5 font-sans text-[10px] font-bold text-rose-400 hover:bg-rose-500/20"
          >
            Retry Call
          </button>
        </div>
      )}

      {/* RENDER DYNAMIC PREDICTION REPORT */}
      {prediction && !loading && !error && (
        <div className="space-y-6">
          
          {/* 1. TOP METERS PANEL */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {/* SIGNAL RATINGS METER */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/30 p-3 text-center">
              <p className="font-mono text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Investment Signal</p>
              <h2 className={`mt-2 font-sans text-2xl font-black tracking-tight ${
                prediction.signal === 'BUY' ? 'text-emerald-500' : prediction.signal === 'SELL' ? 'text-rose-500' : 'text-amber-500'
              }`}>
                {prediction.signal}
              </h2>
              <span className="mt-1 inline-block text-[10px] font-mono text-zinc-400 font-semibold uppercase">{prediction.trend}</span>
            </div>

            {/* CONFIDENCE DIAL */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/30 p-3 text-center">
              <p className="font-mono text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Confidence Rating</p>
              <h2 className="mt-2 font-mono text-2xl font-extrabold text-white">
                {prediction.confidence}%
              </h2>
              <div className="mt-2 mx-auto h-1.5 w-24 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-sky-400" 
                  style={{ width: `${prediction.confidence}%` }}
                />
              </div>
            </div>

            {/* RISK & TARGETS */}
            <div className="col-span-2 md:col-span-1 rounded-xl border border-zinc-900 bg-zinc-900/30 p-3 text-center">
              <p className="font-mono text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Projected 12M Target</p>
              <h2 className="mt-2 font-mono text-2xl font-extrabold text-emerald-400">
                ${prediction.targetPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h2>
              <span className={`mt-1 inline-flex items-center gap-1 font-sans text-[10px] font-semibold ${
                prediction.risk === 'LOW' ? 'text-emerald-400' : prediction.risk === 'MEDIUM' ? 'text-amber-400' : 'text-rose-400'
              }`}>
                <ShieldCheck className="h-3 w-3" /> {prediction.risk} Risk Profile
              </span>
            </div>
          </div>

          {/* 2. SPECIFIC SUMMARIES (TECHNICAL / FUNDAMENTALS) */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="rounded-xl border border-zinc-900 bg-black/25 p-4">
              <h4 className="font-sans text-xs font-bold text-white uppercase tracking-wider mb-2 border-b border-zinc-900 pb-1.5">
                Technical Model Analysis
              </h4>
              <p className="font-sans text-xs leading-relaxed text-zinc-400">
                {prediction.technicalAnalysis}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-900 bg-black/25 p-4">
              <h4 className="font-sans text-xs font-bold text-white uppercase tracking-wider mb-2 border-b border-zinc-900 pb-1.5">
                Fundamental Analysis
              </h4>
              <p className="font-sans text-xs leading-relaxed text-zinc-400">
                {prediction.fundamentalAnalysis}
              </p>
            </div>
          </div>

          {/* 3. FINAL RECOMMENDATION TEXT CARD */}
          <div className="rounded-xl border border-indigo-900/30 bg-indigo-500/5 p-4 ring-1 ring-indigo-500/10">
            <div className="flex items-center gap-1.5 mb-2.5">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <h4 className="font-sans text-xs font-bold text-indigo-400 uppercase tracking-wider">
                AI Investment Recommendation
              </h4>
            </div>
            <p className="font-sans text-xs leading-relaxed text-zinc-300">
              {prediction.recommendation}
            </p>
          </div>

          {/* FOOTER STATEMENTS */}
          <p className="text-[9px] font-mono leading-relaxed text-zinc-600">
            DISCLAIMER: Apex Quant predictions are generated algorithmically using Gemini AI based on historical aggregates. They are provided solely for quantitative reference. None of the recommendations constitute licensed investment advice or financial guarantees.
          </p>
        </div>
      )}
    </div>
  );
};
