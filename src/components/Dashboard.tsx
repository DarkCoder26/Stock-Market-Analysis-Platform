import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { Stock, Crypto, GlobalIndex, EconomicEvent, IPOInfo } from '../types.js';
import { 
  Search, TrendingUp, TrendingDown, Layers, HelpCircle, 
  DollarSign, Activity, Calendar, Award, Zap, ChevronRight, Star 
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { 
    stocks, selectedStock, setSelectedStock, indices, cryptos, 
    calendar, ipos, watchlist, addToWatchlist, removeFromWatchlist 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'gainers' | 'losers' | 'active' | 'trending'>('all');
  const [selectedSectorFilter, setSelectedSectorFilter] = useState<string | null>(null);
  
  // IPO filter
  const [ipoFilter, setIpoFilter] = useState<'All' | 'Upcoming' | 'Open' | 'Closed'>('All');

  // Sector calculations for Heatmap
  const sectors = [
    { id: 'tech', name: 'Technology', count: stocks.filter(s => s.sector === 'Technology').length },
    { id: 'banking', name: 'Banking', count: stocks.filter(s => s.sector === 'Banking').length },
    { id: 'health', name: 'Healthcare', count: stocks.filter(s => s.sector === 'Healthcare').length },
    { id: 'energy', name: 'Energy', count: stocks.filter(s => s.sector === 'Energy').length },
    { id: 'auto', name: 'Automobile', count: stocks.filter(s => s.sector === 'Automobile').length },
    { id: 'consumer', name: 'Consumer Goods', count: stocks.filter(s => s.sector === 'Consumer Goods').length },
    { id: 'finance', name: 'Finance', count: 1 }, // combined representation
    { id: 'telecom', name: 'Telecom', count: 0 } // default empty placeholders
  ];

  // Calculate sector average performance dynamically based on simulated values
  const getSectorAvgPerformance = (sectorName: string) => {
    const matches = stocks.filter(s => s.sector === sectorName);
    if (matches.length === 0) {
      if (sectorName === 'Finance') return 0.52;
      return -0.12; // telecom default fallback
    }
    const sum = matches.reduce((acc, s) => acc + s.changePercent, 0);
    return Number((sum / matches.length).toFixed(2));
  };

  // Filter stocks based on query, tabs, and sector selection
  const filteredStocks = stocks.filter(s => {
    // 1. Search Query
    const query = searchQuery.toLowerCase();
    const matchQuery = s.symbol.toLowerCase().includes(query) || 
                       s.name.toLowerCase().includes(query) || 
                       s.sector.toLowerCase().includes(query);
    if (!matchQuery) return false;

    // 2. Sector Filter
    if (selectedSectorFilter && s.sector !== selectedSectorFilter) return false;

    // 3. Tab Categorization
    if (stockFilter === 'gainers') return s.changePercent > 0;
    if (stockFilter === 'losers') return s.changePercent < 0;
    if (stockFilter === 'active') return s.volume > 10000000;
    if (stockFilter === 'trending') return Math.abs(s.changePercent) > 2.0;

    return true;
  }).sort((a, b) => {
    if (stockFilter === 'gainers') return b.changePercent - a.changePercent;
    if (stockFilter === 'losers') return a.changePercent - b.changePercent;
    if (stockFilter === 'active') return b.volume - a.volume;
    return 0; // default initial layout
  });

  return (
    <div className="space-y-6">
      
      {/* ================= SECTION A: SEARCH & HEATMAP ================= */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* 1. SECTOR HEATMAP */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-indigo-400" />
              <h3 className="font-sans text-sm font-bold text-white">Interactive Sector Heatmap</h3>
            </div>
            {selectedSectorFilter && (
              <button 
                onClick={() => setSelectedSectorFilter(null)} 
                className="font-mono text-[10px] text-zinc-500 hover:text-white border border-zinc-800 px-2 py-1 rounded bg-black/30 cursor-pointer"
              >
                Clear Heatmap Filter
              </button>
            )}
          </div>

          {/* GRID RENDER HEATMAP */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {sectors.map(sec => {
              const performance = getSectorAvgPerformance(sec.name);
              const isUp = performance >= 0;
              const isSelected = selectedSectorFilter === sec.name;

              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedSectorFilter(isSelected ? null : sec.name)}
                  className={`group relative rounded-xl border p-3.5 cursor-pointer transition-all ${
                    isSelected 
                      ? 'border-indigo-500 bg-indigo-500/10 shadow-lg' 
                      : isUp 
                        ? 'border-emerald-950/40 bg-emerald-500/5 hover:border-emerald-500/30' 
                        : 'border-rose-950/40 bg-rose-500/5 hover:border-rose-500/30'
                  }`}
                >
                  <p className="font-sans text-xs font-bold text-zinc-100 group-hover:text-white transition-colors">{sec.name}</p>
                  <p className="mt-1 font-mono text-[11px] text-zinc-500 uppercase">{sec.count} Assets</p>
                  <div className={`mt-3 inline-flex items-center font-mono text-xs font-bold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {isUp ? '+' : ''}{performance}%
                    {isUp ? <TrendingUp className="ml-0.5 h-3.5 w-3.5" /> : <TrendingDown className="ml-0.5 h-3.5 w-3.5" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. LIVE STOCK SEARCH CONTROLLER */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Search className="h-4.5 w-4.5 text-indigo-400" />
              <h3 className="font-sans text-sm font-bold text-white">Live Stock Search</h3>
            </div>
            
            <p className="font-sans text-xs text-zinc-400 leading-relaxed mb-4">
              Search by typing corporate names (e.g. Apple), symbols (e.g. AAPL), or industries. Sector Heatmap triggers will filter listings below automatically.
            </p>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="Search symbol, company, sector..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/30 py-2.5 pl-10 pr-4 font-sans text-sm text-white placeholder-zinc-500 outline-none focus:border-indigo-500 focus:bg-zinc-900 transition-all"
              />
            </div>
          </div>

          {selectedStock && (
            <div className="mt-4 pt-4 border-t border-zinc-900 flex items-center justify-between">
              <div>
                <p className="font-mono text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Active Focus</p>
                <p className="font-sans text-xs font-bold text-white mt-1">{selectedStock.name} ({selectedStock.symbol})</p>
              </div>
              <span className={`inline-flex items-center font-mono text-xs font-semibold ${selectedStock.changePercent >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {selectedStock.changePercent >= 0 ? '+' : ''}{selectedStock.changePercent}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ================= SECTION B: ALL STOCK MONITOR ================= */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
        
        {/* FILTERS TABS BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="font-sans text-sm font-bold text-white">Market Desk Equities</h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-zinc-900">
            {(['all', 'gainers', 'losers', 'active', 'trending'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setStockFilter(tab)}
                className={`rounded-lg px-3 py-1.5 font-sans text-[11px] font-bold capitalize transition-all cursor-pointer ${stockFilter === tab ? 'bg-indigo-600 text-white shadow' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                {tab === 'all' ? 'All Equities' : tab === 'active' ? 'Most Active' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* EQUITIES GRID LIST */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-900">
            <thead>
              <tr className="text-left font-mono text-[10px] uppercase text-zinc-500 tracking-wider">
                <th className="py-3 px-4">Ticker</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-right">Today's Change</th>
                <th className="py-3 px-4 text-right">P/E Ratio</th>
                <th className="py-3 px-4 text-right">EPS</th>
                <th className="py-3 px-4 text-right">Dividend</th>
                <th className="py-3 px-4 text-right">Volume</th>
                <th className="py-3 px-4 text-center">Watchlist</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-sm">
              {filteredStocks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-zinc-500">
                    No equities correspond to your chosen filter query.
                  </td>
                </tr>
              ) : (
                filteredStocks.map(stock => {
                  const isSelected = selectedStock?.symbol === stock.symbol;
                  const isUp = stock.changePercent >= 0;
                  const inWatchlist = watchlist.includes(stock.symbol);

                  return (
                    <tr 
                      key={stock.symbol}
                      onClick={() => setSelectedStock(stock)}
                      className={`group hover:bg-zinc-900/30 cursor-pointer transition-colors ${isSelected ? 'bg-indigo-500/5' : ''}`}
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-zinc-100 group-hover:text-indigo-400 transition-colors">
                        {stock.symbol}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-sans font-semibold text-zinc-300">{stock.name}</div>
                        <div className="font-mono text-[9px] text-zinc-500">{stock.sector}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-zinc-100">
                        ${stock.price.toFixed(2)}
                      </td>
                      <td className={`py-3.5 px-4 text-right font-mono font-semibold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {isUp ? '+' : ''}{stock.changePercent}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-zinc-400">{stock.peRatio}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-zinc-400">${stock.eps}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-zinc-400">{stock.dividendYield}%</td>
                      <td className="py-3.5 px-4 text-right font-mono text-zinc-400">
                        {(stock.volume / 1e6).toFixed(1)}M
                      </td>
                      <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => inWatchlist ? removeFromWatchlist(stock.symbol) : addToWatchlist(stock.symbol)}
                          className={`rounded p-1 transition-colors hover:bg-zinc-800 ${inWatchlist ? 'text-amber-500' : 'text-zinc-600 hover:text-white'}`}
                        >
                          <Star className="h-4 w-4 fill-current" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= SECTION C: CRYPTO, IPOS & INDICES ================= */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* 1. CRYPTO TRACKER */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="font-sans text-sm font-bold text-white">Cryptocurrency Desk</h3>
          </div>

          <div className="space-y-3.5 max-h-96 overflow-y-auto">
            {cryptos.map(crypto => {
              const isUp = crypto.changePercent >= 0;
              return (
                <div 
                  key={crypto.symbol}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-900 bg-black/20 hover:border-zinc-800 transition-all"
                >
                  <div>
                    <span className="font-mono font-bold text-zinc-100">{crypto.symbol}</span>
                    <span className="ml-2 font-sans text-xs text-zinc-500">{crypto.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-zinc-200">${crypto.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    <p className={`font-mono text-[10px] font-semibold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {isUp ? '+' : ''}{crypto.changePercent}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. IPO REGISTER */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Award className="h-4.5 w-4.5 text-indigo-400" />
                <h3 className="font-sans text-sm font-bold text-white">IPO Center</h3>
              </div>
              <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-zinc-900">
                {(['All', 'Open'] as const).map(f => (
                  <button 
                    key={f}
                    onClick={() => setIpoFilter(f)}
                    className={`rounded px-1.5 py-0.5 font-sans text-[9px] font-bold cursor-pointer ${ipoFilter === f ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 max-h-90 overflow-y-auto">
              {ipos
                .filter(i => ipoFilter === 'All' || i.status === ipoFilter)
                .map(ipo => (
                  <div key={ipo.id} className="p-3 rounded-xl border border-zinc-900 bg-black/20">
                    <div className="flex items-center justify-between">
                      <span className="font-sans text-xs font-bold text-zinc-200">{ipo.company}</span>
                      <span className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold ${
                        ipo.status === 'Open' ? 'bg-emerald-500/10 text-emerald-400' : ipo.status === 'Upcoming' ? 'bg-sky-500/10 text-sky-400' : 'bg-zinc-900 text-zinc-500'
                      }`}>
                        {ipo.status}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-3 gap-2 text-center text-[10px] font-mono divide-x divide-zinc-900">
                      <div>
                        <p className="text-zinc-500">Listing</p>
                        <p className="mt-0.5 text-zinc-300 font-semibold">{ipo.date}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">GMP</p>
                        <p className="mt-0.5 text-emerald-500 font-bold">{ipo.gmp}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Subscribed</p>
                        <p className="mt-0.5 text-indigo-400 font-semibold">{ipo.subscription}</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* 3. GLOBAL MARKET INDICES */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="font-sans text-sm font-bold text-white">Global Indices</h3>
          </div>

          <div className="space-y-3.5 max-h-96 overflow-y-auto">
            {indices.map(idx => {
              const isUp = idx.changePercent >= 0;
              return (
                <div key={idx.symbol} className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-900 bg-black/20">
                  <div>
                    <p className="font-sans text-xs font-bold text-zinc-200">{idx.name}</p>
                    <p className="font-mono text-[9px] text-zinc-500">{idx.symbol}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs font-bold text-zinc-200">{idx.price.toLocaleString()}</p>
                    <p className={`font-mono text-[10px] font-semibold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {isUp ? '+' : ''}{idx.changePercent}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ================= SECTION D: ECONOMIC CALENDAR ================= */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-4.5 w-4.5 text-indigo-400" />
          <h3 className="font-sans text-sm font-bold text-white">Economic Indicator Calendar</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-900">
            <thead>
              <tr className="text-left font-mono text-[10px] uppercase text-zinc-500 tracking-wider">
                <th className="py-2.5 px-4">Event</th>
                <th className="py-2.5 px-4">Schedule Date</th>
                <th className="py-2.5 px-4 text-center">Importance</th>
                <th className="py-2.5 px-4 text-right">Actual</th>
                <th className="py-2.5 px-4 text-right">Forecast</th>
                <th className="py-2.5 px-4 text-right">Previous</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-xs">
              {calendar.map(evt => (
                <tr key={evt.id} className="hover:bg-zinc-900/10">
                  <td className="py-3 px-4 font-sans font-bold text-zinc-300">{evt.event}</td>
                  <td className="py-3 px-4 font-mono text-zinc-400">{evt.date}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`rounded-full px-2 py-0.5 font-sans font-semibold text-[9px] ${
                      evt.importance === 'High' ? 'bg-red-500/10 text-red-400' : evt.importance === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-zinc-900 text-zinc-500'
                    }`}>
                      {evt.importance}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-zinc-100">{evt.actual}</td>
                  <td className="py-3 px-4 text-right font-mono text-zinc-400">{evt.forecast}</td>
                  <td className="py-3 px-4 text-right font-mono text-zinc-400">{evt.previous}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
