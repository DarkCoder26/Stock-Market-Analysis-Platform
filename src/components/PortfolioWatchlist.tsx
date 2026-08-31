import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Briefcase, Plus, Minus, Bell, Star, DollarSign, Activity, Trash2 
} from 'lucide-react';

export const PortfolioWatchlist: React.FC = () => {
  const { 
    stocks, cryptos, watchlist, removeFromWatchlist, portfolio, 
    addPortfolioAsset, removePortfolioAsset, priceAlerts, addPriceAlert, 
    removePriceAlert, user 
  } = useApp();

  // Buy/Sell form state
  const [tradeSymbol, setTradeSymbol] = useState('AAPL');
  const [tradeShares, setTradeShares] = useState<number>(1);
  const [tradePrice, setTradePrice] = useState<number>(180);
  
  // Alert form state
  const [alertSymbol, setAlertSymbol] = useState('AAPL');
  const [alertTarget, setAlertTarget] = useState<number>(190);
  const [alertDirection, setAlertDirection] = useState<'above' | 'below'>('above');

  // Combined asset values calculation
  const calculatedHoldings = portfolio.map(asset => {
    // find latest price
    let currentPrice = asset.averageBuyPrice;
    if (asset.type === 'stock') {
      const match = stocks.find(s => s.symbol === asset.symbol);
      if (match) currentPrice = match.price;
    } else {
      const match = cryptos.find(c => c.symbol === asset.symbol);
      if (match) currentPrice = match.price;
    }

    const buyValue = asset.shares * asset.averageBuyPrice;
    const currentValue = asset.shares * currentPrice;
    const netGain = currentValue - buyValue;
    const gainPercent = buyValue === 0 ? 0 : (netGain / buyValue) * 100;

    return {
      ...asset,
      currentPrice,
      buyValue,
      currentValue,
      netGain,
      gainPercent
    };
  });

  const totalInvestment = calculatedHoldings.reduce((acc, h) => acc + h.buyValue, 0);
  const totalValue = calculatedHoldings.reduce((acc, h) => acc + h.currentValue, 0);
  const totalGain = totalValue - totalInvestment;
  const totalGainPercent = totalInvestment === 0 ? 0 : (totalGain / totalInvestment) * 100;

  // Pie chart sector allocation calculations
  const sectorAllocationMap: { [sector: string]: number } = {};
  calculatedHoldings.forEach(h => {
    let sector = 'Cryptocurrency';
    if (h.type === 'stock') {
      const match = stocks.find(s => s.symbol === h.symbol);
      if (match) sector = match.sector;
    }
    sectorAllocationMap[sector] = (sectorAllocationMap[sector] || 0) + h.currentValue;
  });

  const pieData = Object.entries(sectorAllocationMap).map(([name, value]) => ({
    name,
    value: Number(value.toFixed(2))
  }));

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#a855f7', '#14b8a6'];

  // Historical portfolio performance curves (last 7 days simulation)
  const historyData = [
    { day: 'Mon', equity: totalValue * 0.94 },
    { day: 'Tue', equity: totalValue * 0.96 },
    { day: 'Wed', equity: totalValue * 0.95 },
    { day: 'Thu', equity: totalValue * 0.98 },
    { day: 'Fri', equity: totalValue * 0.97 },
    { day: 'Sat', equity: totalValue * 1.01 },
    { day: 'Sun', equity: totalValue }
  ];

  const handleTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tradeShares <= 0 || tradePrice <= 0) return;
    addPortfolioAsset(tradeSymbol, tradeShares, tradePrice);
  };

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (alertTarget <= 0) return;
    addPriceAlert(alertSymbol, alertTarget, alertDirection);
  };

  return (
    <div className="space-y-6">
      
      {/* ================= SECTION A: PORTFOLIO MAIN BOARD ================= */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* 1. AGGREGATED VALUE CARDS & PERFORMANCE PLOT */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <div className="flex items-center gap-2 mb-4 border-b border-zinc-900 pb-3">
            <Briefcase className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="font-sans text-sm font-bold text-white">Interactive Investment Portfolio</h3>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6 text-center">
            <div className="rounded-xl border border-zinc-900 bg-black/20 p-3">
              <p className="font-mono text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Total Investment</p>
              <h3 className="mt-1 font-mono text-base sm:text-lg md:text-xl font-extrabold text-zinc-300">
                ${totalInvestment.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="rounded-xl border border-zinc-900 bg-black/20 p-3">
              <p className="font-mono text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Current Valuation</p>
              <h3 className="mt-1 font-mono text-base sm:text-lg md:text-xl font-extrabold text-white">
                ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="rounded-xl border border-zinc-900 bg-black/20 p-3">
              <p className="font-mono text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Net profit / loss</p>
              <h3 className={`mt-1 font-mono text-base sm:text-lg md:text-xl font-extrabold inline-flex items-center gap-1 ${totalGain >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ${totalGain.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                <span className="text-[10px] font-semibold">({totalGainPercent.toFixed(1)}%)</span>
              </h3>
            </div>
          </div>

          {/* PORTFOLIO HISTORICAL EQUITY CHART */}
          <div className="h-60 w-full bg-zinc-950">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData} margin={{ top: 10, right: 5, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="equityGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="#52525b" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
                <YAxis stroke="#52525b" tick={{ fontSize: 10, fontFamily: 'monospace' }} orientation="right" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px', color: '#10b981' }}
                />
                <Area type="monotone" dataKey="equity" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#equityGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. ALLOCATION PIE CHART */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-zinc-900 pb-3">
              <Activity className="h-4.5 w-4.5 text-indigo-400" />
              <h3 className="font-sans text-sm font-bold text-white">Asset Allocation</h3>
            </div>

            {pieData.length === 0 ? (
              <div className="py-20 text-center text-xs text-zinc-500 font-sans">
                Purchase equities to plot your capital allocation weights.
              </div>
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#2a2a2e', borderRadius: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="space-y-1.5 mt-4">
            {pieData.map((d, index) => {
              const weight = totalValue === 0 ? 0 : (d.value / totalValue) * 100;
              return (
                <div key={d.name} className="flex items-center justify-between text-xs font-sans">
                  <div className="inline-flex items-center gap-1.5 text-zinc-400">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    {d.name}
                  </div>
                  <span className="font-mono text-zinc-100 font-bold">{weight.toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ================= SECTION B: PORTFOLIO HOLDINGS & TRADE DESK ================= */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* 1. HOLDINGS TABLE LIST */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <h3 className="font-sans text-sm font-bold text-white mb-4">Core Assets & Positions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-900">
              <thead>
                <tr className="text-left font-mono text-[10px] uppercase text-zinc-500 tracking-wider">
                  <th className="py-2 px-3">Asset</th>
                  <th className="py-2 px-3 text-right">Shares</th>
                  <th className="py-2 px-3 text-right">Avg Cost</th>
                  <th className="py-2 px-3 text-right">Current Price</th>
                  <th className="py-2 px-3 text-right">Total Gain</th>
                  <th className="py-2 px-3 text-center">Liquidation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-xs">
                {calculatedHoldings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-zinc-500 font-sans">
                      You hold no active shares or coins in your portfolio currently.
                    </td>
                  </tr>
                ) : (
                  calculatedHoldings.map(hold => {
                    const isUp = hold.netGain >= 0;
                    return (
                      <tr key={hold.symbol} className="hover:bg-zinc-900/10">
                        <td className="py-3 px-3">
                          <span className="font-mono font-bold text-white">{hold.symbol}</span>
                          <span className="ml-1.5 font-sans text-zinc-500">{hold.name}</span>
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-zinc-300">{hold.shares}</td>
                        <td className="py-3 px-3 text-right font-mono text-zinc-400">${hold.averageBuyPrice.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right font-mono text-zinc-300">${hold.currentPrice.toFixed(2)}</td>
                        <td className={`py-3 px-3 text-right font-mono font-bold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isUp ? '+' : ''}${hold.netGain.toFixed(2)}
                          <span className="ml-1 text-[10px] font-semibold">({hold.gainPercent.toFixed(1)}%)</span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => removePortfolioAsset(hold.symbol)}
                            className="rounded p-1 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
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

        {/* 2. INTEGRATED TRADE DESK EXECUTION */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900 flex flex-col justify-between">
          <form onSubmit={handleTradeSubmit} className="space-y-4">
            <h3 className="font-sans text-sm font-bold text-white border-b border-zinc-900 pb-2 mb-3">Instant Trade Desk</h3>
            
            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Asset Symbol</label>
              <select
                value={tradeSymbol}
                onChange={(e) => {
                  setTradeSymbol(e.target.value);
                  const isCrypto = ['BTC', 'ETH', 'SOL', 'XRP', 'DOGE', 'BNB'].includes(e.target.value.toUpperCase());
                  const price = isCrypto
                    ? (cryptos.find(c => c.symbol === e.target.value)?.price || 1)
                    : (stocks.find(s => s.symbol === e.target.value)?.price || 1);
                  setTradePrice(price);
                }}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 text-zinc-100 outline-none"
              >
                <optgroup label="Stocks">
                  {stocks.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol} - {s.name}</option>)}
                </optgroup>
                <optgroup label="Crypto">
                  {cryptos.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol} - {c.name}</option>)}
                </optgroup>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Amount / Shares</label>
                <input
                  type="number"
                  step="any"
                  required
                  min={0.001}
                  value={tradeShares}
                  onChange={(e) => setTradeShares(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-mono text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Buy Price ($)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={tradePrice}
                  onChange={(e) => setTradePrice(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-mono text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 font-sans text-xs font-bold text-white hover:bg-emerald-500 shadow shadow-emerald-500/10 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Execute Buy Position
            </button>
          </form>
        </div>
      </div>

      {/* ================= SECTION C: WATCHLIST & TRIGGER ALERTS ================= */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* 1. MY WATCHLIST TRACKER */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <h3 className="font-sans text-sm font-bold text-white mb-4">Favorite Market Watchlist</h3>
          <div className="space-y-3">
            {watchlist.length === 0 ? (
              <p className="py-10 text-center text-xs text-zinc-500">
                No active symbols in your Watchlist. Star symbols on the Market Desk.
              </p>
            ) : (
              watchlist.map(sym => {
                const stock = stocks.find(s => s.symbol === sym);
                const crypto = cryptos.find(c => c.symbol === sym);
                const asset = stock || crypto;

                if (!asset) return null;
                const isUp = asset.changePercent >= 0;

                return (
                  <div key={sym} className="flex items-center justify-between p-3 rounded-xl border border-zinc-900 bg-black/15">
                    <div>
                      <span className="font-mono font-bold text-zinc-100">{sym}</span>
                      <span className="ml-2 font-mono text-[10px] text-zinc-500 uppercase">
                        {stock ? 'EQUITY' : 'COIN'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-mono text-xs font-bold text-zinc-200">${asset.price.toFixed(2)}</p>
                        <p className={`font-mono text-[9px] font-semibold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {isUp ? '+' : ''}{asset.changePercent}%
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromWatchlist(sym)}
                        className="text-zinc-500 hover:text-red-500 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 2. TRIGGER ALERTS CONFIGS */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900 flex flex-col justify-between">
          <form onSubmit={handleAlertSubmit} className="space-y-4">
            <h3 className="font-sans text-sm font-bold text-white border-b border-zinc-900 pb-2 mb-3">Add Price Alerts</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Asset Symbol</label>
                <select
                  value={alertSymbol}
                  onChange={(e) => setAlertSymbol(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 text-zinc-100 outline-none text-xs"
                >
                  {stocks.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol}</option>)}
                  {cryptos.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Trigger Condition</label>
                <select
                  value={alertDirection}
                  onChange={(e) => setAlertDirection(e.target.value as 'above' | 'below')}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 text-zinc-100 outline-none text-xs"
                >
                  <option value="above">Price surges above</option>
                  <option value="below">Price drops below</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Target Price ($)</label>
              <input
                type="number"
                step="any"
                required
                value={alertTarget}
                onChange={(e) => setAlertTarget(Number(e.target.value))}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-mono text-sm text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 font-sans text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
            >
              <Bell className="h-4 w-4" /> Add Price Alert
            </button>
          </form>

          {/* ACTIVE ALERTS TABLE LIST */}
          <div className="mt-4 pt-4 border-t border-zinc-900 space-y-2">
            <h4 className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Configured Triggers ({priceAlerts.length})</h4>
            <div className="max-h-24 overflow-y-auto space-y-1.5">
              {priceAlerts.map(alert => (
                <div key={alert.id} className="flex items-center justify-between text-[11px] font-mono p-2 rounded bg-black/40 border border-zinc-900/50">
                  <span className="text-zinc-300">
                    {alert.symbol} {alert.type === 'above' ? '▲' : '▼'} ${alert.targetPrice}
                  </span>
                  <button onClick={() => removePriceAlert(alert.id)} className="text-zinc-500 hover:text-red-500">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
