import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext.js';
import { Navbar } from './components/Navbar.js';
import { Hero } from './components/Hero.js';
import { Dashboard } from './components/Dashboard.js';
import { ChartSection } from './components/ChartSection.js';
import { AIPredictionSection } from './components/AIPredictionSection.js';
import { PortfolioWatchlist } from './components/PortfolioWatchlist.js';
import { NewsFeed } from './components/NewsFeed.js';
import { AdminPanel } from './components/AdminPanel.js';
import { AuthModal } from './components/AuthModal.js';
import { Flame, Landmark, BookOpen, Clock, Tag, ShieldCheck, Heart, Info, LogIn } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { currentTab, setCurrentTab, user, loading } = useApp();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-zinc-400">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-500/25 opacity-75" />
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold tracking-widest uppercase text-indigo-400">
          Syncing Market Feeds...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100 selection:bg-indigo-500/30">
      
      {/* 1. MAIN NAVIGATION */}
      <Navbar onOpenAuth={() => setIsAuthModalOpen(true)} />

      {/* 2. CORE VIEW SWITCHING */}
      <main className="flex-grow">
        
        {/* TAB A: OVERVIEW / LANDING */}
        {currentTab === 'landing' && (
          <div className="space-y-6">
            <Hero />
            
            {/* Quick overview widgets on landing page */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                    <h3 className="font-sans text-sm font-bold text-zinc-300">Hot Broadsheet Headlines</h3>
                    <button 
                      onClick={() => setCurrentTab('dashboard')} 
                      className="font-sans text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      View All News &rarr;
                    </button>
                  </div>
                  <NewsFeed />
                </div>

                <div className="space-y-6">
                  <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5">
                    <h4 className="font-sans text-xs font-bold text-zinc-300 mb-3 border-b border-zinc-900 pb-2">Institutional Access</h4>
                    {user ? (
                      <div className="space-y-3">
                        <p className="font-sans text-xs text-zinc-400">Logged in as:</p>
                        <div className="flex items-center gap-2.5 bg-black/40 p-3 rounded-lg border border-zinc-900">
                          <div className="h-8 w-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold font-mono">
                            {user.name[0]}
                          </div>
                          <div>
                            <p className="font-sans text-xs font-bold text-white">{user.name}</p>
                            <p className="font-mono text-[9px] text-zinc-500">{user.email}</p>
                          </div>
                        </div>
                        {user.isAdmin && (
                          <button
                            onClick={() => setCurrentTab('admin')}
                            className="w-full inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/5 font-sans text-xs font-semibold text-amber-400"
                          >
                            Enter Admin Suite
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                          Unlock investment builders, live pricing alerts, corporate IPO bidding trackers, and personalized portfolios.
                        </p>
                        <button
                          onClick={() => setIsAuthModalOpen(true)}
                          className="w-full inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 font-sans text-xs font-bold text-white"
                        >
                          <LogIn className="h-3.5 w-3.5" /> Sign in or Register
                        </button>

                        <div className="rounded bg-zinc-900/50 border border-zinc-800 p-2.5">
                          <p className="font-sans text-[10px] text-zinc-500 leading-relaxed font-semibold">
                            💡 ADMIN DEMO: Sign in with email <span className="text-zinc-300">satishchaudhary63396@gmail.com</span> to activate full system administrative controls.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-5 space-y-3">
                    <h4 className="font-sans text-xs font-bold text-zinc-300 border-b border-zinc-900 pb-2">Exchange Status</h4>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400 font-sans">NYSE / NASDAQ</span>
                      <span className="font-mono text-emerald-500 font-bold inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> OPEN (UTC)
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400 font-sans">Crypto Markets</span>
                      <span className="font-mono text-emerald-500 font-bold inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> OPEN (24H)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB B: ACTIVE TRADING DESK */}
        {currentTab === 'dashboard' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid lg:grid-cols-3 gap-6">
              
              {/* LEFT COLUMN: VISUAL CHARTS & AI ANALYTICS & NEWS FEED */}
              <div className="lg:col-span-2 space-y-6">
                <ChartSection />
                <AIPredictionSection />
                <NewsFeed />
              </div>

              {/* RIGHT COLUMN: EQUITIES MONITOR & CRYPTOS & IPOS */}
              <div className="space-y-6">
                <Dashboard />
              </div>
            </div>
          </div>
        )}

        {/* TAB C: PORTFOLIO & WATCHLISTS */}
        {currentTab === 'portfolio' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <PortfolioWatchlist />
          </div>
        )}

        {/* TAB D: ADMIN CONTROLS */}
        {currentTab === 'admin' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <AdminPanel />
          </div>
        )}
      </main>

      {/* 3. TERMINAL FOOTER DISCLAIMERS */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-10 mt-12 text-zinc-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-black text-indigo-400">Ω APEX</span>
              <span>Institutional Trading Network</span>
            </div>
            <div className="flex flex-wrap gap-4">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Exchange</a>
              <a href="#" className="hover:text-white transition-colors">SEC Disclosures</a>
              <a href="#" className="hover:text-white transition-colors">API Endpoint Documentation</a>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-black/40 p-4 font-mono text-[9px] leading-relaxed text-zinc-600">
            <p>
              SYSTEM SECURITY ACCREDITED BY THE APEX BOARD. ALL STATS, EQUITY ASSESSMENTS, CRYPTO VALUATIONS, NEWS SUMMARIES, AND GEMINI AI ALGORITHMIC FORECASTS REPRESENT LOGGED ANALYTICS DELIVERED OVER PERSISTENT CLOUD INSTANCES. HISTORICAL DATASETS ARE UPDATED EVERY 4 SECONDS FROM BACKEND ROUTERS. ALL TRADING DEMOS ARE RUN UNDER DRY-RUN SANDBOX RESTRICTIONS. INVESTING CARRIES COGNATE RISK.
            </p>
            <p className="mt-2 text-center text-[10px] text-zinc-500">
              Made with <Heart className="inline h-3 w-3 text-rose-500 fill-current" /> for Satish Chaudhary &bull; 2026 Apex Trading Inc.
            </p>
          </div>
        </div>
      </footer>

      {/* 4. MODALS & FLYOUTS */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
