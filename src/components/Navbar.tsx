import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { TrendingUp, TrendingDown, Bell, LogIn, LogOut, ShieldAlert, User, Menu, X, HelpCircle } from 'lucide-react';

interface NavbarProps {
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth }) => {
  const { stocks, cryptos, user, logout, currentTab, setCurrentTab, notifications, clearNotifications } = useApp();
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Combine stocks and crypto for scrolling banner
  const tickerItems = [
    ...stocks.map(s => ({ symbol: s.symbol, price: s.price, changePercent: s.changePercent, type: 'stock' })),
    ...cryptos.map(c => ({ symbol: c.symbol, price: c.price, changePercent: c.changePercent, type: 'crypto' }))
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/85 backdrop-blur-md">
      {/* 1. REAL-TIME SCROLLING TICKER (BLOOMBERG-STYLE BANNERS) */}
      <div className="relative w-full overflow-hidden border-b border-zinc-900 bg-black/60 py-1 text-xs">
        <div className="flex animate-scroll whitespace-nowrap">
          {/* Render twice for seamless looping scrolling */}
          {Array(2).fill(0).map((_, groupIdx) => (
            <div key={groupIdx} className="flex gap-8 px-4">
              {tickerItems.map((item, idx) => (
                <div 
                  key={`${groupIdx}-${item.symbol}-${idx}`} 
                  className="inline-flex items-center gap-2 cursor-pointer hover:bg-zinc-900/40 p-1 rounded"
                  onClick={() => {
                    if (item.type === 'stock') {
                      const matched = stocks.find(s => s.symbol === item.symbol);
                      if (matched) {
                        setCurrentTab('dashboard');
                      }
                    }
                  }}
                >
                  <span className="font-mono font-bold text-zinc-300">{item.symbol}</span>
                  <span className="font-mono text-zinc-100">${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  <span className={`inline-flex items-center text-[10px] font-semibold ${item.changePercent >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {item.changePercent >= 0 ? '+' : ''}{item.changePercent}%
                    {item.changePercent >= 0 ? (
                      <TrendingUp className="ml-0.5 h-3 w-3" />
                    ) : (
                      <TrendingDown className="ml-0.5 h-3 w-3" />
                    )}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 2. CORE NAVBAR ACTIONS */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* LOGO */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-indigo-500 bg-indigo-950/50">
            <span className="font-mono text-xl font-black tracking-tighter text-indigo-400">Ω</span>
          </div>
          <div>
            <span className="font-sans text-lg font-bold tracking-tight text-white sm:text-xl">APEX</span>
            <span className="ml-1.5 rounded bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-indigo-400 uppercase tracking-wider">TRADING</span>
          </div>
        </div>

        {/* DESKTOP TABS */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            onClick={() => setCurrentTab('landing')}
            className={`rounded-md px-3.5 py-2 font-sans text-sm font-medium transition-colors ${currentTab === 'landing' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-white'}`}
          >
            Overview
          </button>
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`rounded-md px-3.5 py-2 font-sans text-sm font-medium transition-colors ${currentTab === 'dashboard' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-white'}`}
          >
            Market Desk
          </button>
          <button
            onClick={() => setCurrentTab('portfolio')}
            className={`rounded-md px-3.5 py-2 font-sans text-sm font-medium transition-colors ${currentTab === 'portfolio' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-white'}`}
          >
            My Portfolio
          </button>
          {user?.isAdmin && (
            <button
              onClick={() => setCurrentTab('admin')}
              className={`rounded-md px-3.5 py-2 font-sans text-sm font-medium text-amber-400 hover:bg-amber-500/10 transition-colors ${currentTab === 'admin' ? 'bg-amber-500/10 border border-amber-500/30' : ''}`}
            >
              Admin Suite
            </button>
          )}
        </nav>

        {/* RIGHT SIDE ACTIONS */}
        <div className="flex items-center gap-3">
          {/* ALERT NOTIFICATIONS */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
              className="relative rounded-full border border-zinc-800 bg-zinc-950 p-2 text-zinc-400 hover:border-zinc-700 hover:text-white transition-all cursor-pointer"
            >
              <Bell className="h-4.5 w-4.5" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 font-mono text-[9px] font-bold text-white">
                  {notifications.length}
                </span>
              )}
            </button>

            {showNotificationDropdown && (
              <div className="absolute right-0 mt-3 w-80 rounded-xl border border-zinc-800 bg-zinc-950 p-4 shadow-xl shadow-black/80 ring-1 ring-zinc-800">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2 mb-2">
                  <h4 className="font-sans text-xs font-semibold text-zinc-300">Market Alerts & Updates</h4>
                  {notifications.length > 0 && (
                    <button onClick={clearNotifications} className="text-[10px] text-zinc-500 hover:text-white cursor-pointer">
                      Clear All
                    </button>
                  )}
                </div>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-zinc-500">
                      No triggers or updates logged.
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="rounded-lg bg-zinc-900/60 p-2.5 text-xs text-zinc-200 border-l-2 border-indigo-500">
                        <p className="leading-relaxed">{n.message}</p>
                        <span className="mt-1 block text-[9px] font-mono text-zinc-500">
                          {n.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* USER AUTH */}
          {user ? (
            <div className="hidden sm:flex items-center gap-3 pl-2 border-l border-zinc-800">
              <div className="text-right">
                <p className="font-sans text-xs font-semibold text-zinc-100">{user.name}</p>
                <p className="font-mono text-[9px] text-zinc-500">{user.email}</p>
              </div>
              <button
                onClick={logout}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-rose-950/50 bg-rose-500/10 px-3.5 font-sans text-xs font-medium text-rose-400 hover:bg-rose-500/20 transition-all cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="hidden sm:inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 font-sans text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 hover:shadow-indigo-500/30 transition-all cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
          )}

          {/* MOBILE MENU TOGGLE */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-zinc-400 hover:text-white"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE DROP-DOWN MENU */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-900 bg-zinc-950 px-4 py-4 space-y-3 shadow-2xl">
          <button
            onClick={() => { setCurrentTab('landing'); setIsMobileMenuOpen(false); }}
            className={`w-full text-left rounded-lg p-3 font-sans text-sm font-medium transition-colors ${currentTab === 'landing' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-white'}`}
          >
            Overview
          </button>
          <button
            onClick={() => { setCurrentTab('dashboard'); setIsMobileMenuOpen(false); }}
            className={`w-full text-left rounded-lg p-3 font-sans text-sm font-medium transition-colors ${currentTab === 'dashboard' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-white'}`}
          >
            Market Desk
          </button>
          <button
            onClick={() => { setCurrentTab('portfolio'); setIsMobileMenuOpen(false); }}
            className={`w-full text-left rounded-lg p-3 font-sans text-sm font-medium transition-colors ${currentTab === 'portfolio' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-white'}`}
          >
            My Portfolio
          </button>
          {user?.isAdmin && (
            <button
              onClick={() => { setCurrentTab('admin'); setIsMobileMenuOpen(false); }}
              className={`w-full text-left rounded-lg p-3 font-sans text-sm font-medium text-amber-400 hover:bg-amber-500/10 transition-colors ${currentTab === 'admin' ? 'bg-amber-500/10' : ''}`}
            >
              Admin Suite
            </button>
          )}

          {user ? (
            <div className="pt-4 border-t border-zinc-900 flex flex-col gap-2">
              <div className="px-3">
                <p className="font-sans text-xs font-semibold text-zinc-200">{user.name}</p>
                <p className="font-mono text-[9px] text-zinc-500">{user.email}</p>
              </div>
              <button
                onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                className="w-full inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-rose-950 bg-rose-500/10 font-sans text-xs font-semibold text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => { onOpenAuth(); setIsMobileMenuOpen(false); }}
              className="w-full inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 font-sans text-xs font-semibold text-white"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
          )}
        </div>
      )}
    </header>
  );
};
