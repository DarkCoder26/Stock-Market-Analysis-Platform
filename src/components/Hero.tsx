import React from 'react';
import { useApp } from '../context/AppContext.js';
import { AreaChart, ShieldCheck, Cpu, Zap, ArrowRight, TrendingUp } from 'lucide-react';

export const Hero: React.FC = () => {
  const { setCurrentTab, user } = useApp();

  return (
    <section className="relative overflow-hidden bg-zinc-950 py-16 lg:py-24">
      {/* GLOWING FINANCIAL GRID BACKGROUND */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f2e_1px,transparent_1px),linear-gradient(to_bottom,#1f1f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[350px] w-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* BADGE ACCENT */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/5 px-3 py-1 text-xs font-semibold text-indigo-400">
            <Zap className="h-3 w-3" />
            Institutional Grade Quantitative Intelligence
          </div>

          {/* MAIN HEADINGS */}
          <h1 className="mt-6 font-sans text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
            Decipher the Markets with <br />
            <span className="bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
              Quantitative AI Precision
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl font-sans text-base text-zinc-400 sm:text-lg md:text-xl leading-relaxed">
            Apex Trading integrates institutional-grade analytics, TradingView-style technical charts, 
            and advanced Gemini AI algorithms to provide real-time stock predictions, signal alerts, 
            and complete portfolio optimization.
          </p>

          {/* CALL TO ACTIONS */}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className="group inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-6 font-sans text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-500 hover:shadow-indigo-500/40 transition-all cursor-pointer"
            >
              Start Investing
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setCurrentTab('dashboard')}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-6 font-sans text-sm font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white hover:bg-zinc-900/50 transition-all cursor-pointer"
            >
              View Markets
            </button>
            <button
              onClick={() => setCurrentTab('portfolio')}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-6 font-sans text-sm font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white hover:bg-zinc-900/50 transition-all cursor-pointer"
            >
              Watchlist
            </button>
          </div>
        </div>

        {/* METRICS / STATISTICS SECTION */}
        <div className="mt-20 border-y border-zinc-900 bg-black/40 backdrop-blur-sm p-6 sm:p-8 rounded-2xl ring-1 ring-zinc-900">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-zinc-900">
            <div className="pt-4 md:pt-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-zinc-500">Total Market Cap</p>
              <h3 className="mt-2 font-mono text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white">$14.28T</h3>
              <p className="mt-1 text-[10px] font-mono text-emerald-500 font-semibold inline-flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" /> +1.4% (24H)
              </p>
            </div>
            <div className="pt-4 md:pt-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-zinc-500">Active Traders</p>
              <h3 className="mt-2 font-mono text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white">482,910+</h3>
              <p className="mt-1 text-[10px] font-mono text-zinc-400">Institutional members</p>
            </div>
            <div className="pt-4 md:pt-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-zinc-500">Daily Volume</p>
              <h3 className="mt-2 font-mono text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white">$842.6B</h3>
              <p className="mt-1 text-[10px] font-mono text-zinc-400">Average liquidity range</p>
            </div>
            <div className="pt-4 md:pt-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-zinc-500">Companies Listed</p>
              <h3 className="mt-2 font-mono text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white">10,240+</h3>
              <p className="mt-1 text-[10px] font-mono text-indigo-400">Equities & Crypto markets</p>
            </div>
          </div>
        </div>

        {/* CAPABILITIES INTRO */}
        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 hover:border-zinc-800 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <AreaChart className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-sans text-lg font-bold text-zinc-100">TradingView Charting</h3>
            <p className="mt-2 font-sans text-sm text-zinc-400 leading-relaxed">
              Toggle Candlestick, Line, or Area charts instantly. Calculate real-time indicators such as SMA, EMA, RSI, MACD, and Bollinger Bands with millisecond calculations.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 hover:border-zinc-800 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-sans text-lg font-bold text-zinc-100">Gemini AI Predictions</h3>
            <p className="mt-2 font-sans text-sm text-zinc-400 leading-relaxed">
              Analyze stock metrics, PE valuations, EPS trends, and real-time news to forecast 12-month target prices, assess technical risks, and generate buy/sell recommendations.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 hover:border-zinc-800 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-sans text-lg font-bold text-zinc-100">Durable Portfolio Sync</h3>
            <p className="mt-2 font-sans text-sm text-zinc-400 leading-relaxed">
              Track buy prices, average costs, total profit margins, and examine your asset allocation weights using beautiful, interactive pie charts and historical equity graphs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
