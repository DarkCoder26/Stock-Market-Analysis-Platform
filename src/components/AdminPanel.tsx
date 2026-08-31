import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Users, ShieldCheck, DollarSign, Newspaper, Award, PlusCircle, Trash2, ChartBar, Settings } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { 
    stocks, adminUsers, setAdminUsers, addAdminNews, addAdminIpo, updateAdminStockPrice, user 
  } = useApp();

  // News Broadcast fields
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<'Company' | 'Market' | 'Crypto' | 'Federal Reserve' | 'IPO' | 'Earnings'>('Market');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsRelated, setNewsRelated] = useState('');

  // IPO Registry fields
  const [ipoCompany, setIpoCompany] = useState('');
  const [ipoDate, setIpoDate] = useState('');
  const [ipoGmp, setIpoGmp] = useState('');
  const [ipoSub, setIpoSub] = useState('');

  // Stock editor fields
  const [selectedStockSymbol, setSelectedStockSymbol] = useState('AAPL');
  const [newStockPrice, setNewStockPrice] = useState<number>(180);

  // User management fields
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState('Trader');

  // Analytical graph data (Platform Registered Members over time)
  const platformGrowthData = [
    { month: 'Jan', members: 120000 },
    { month: 'Feb', members: 165000 },
    { month: 'Mar', members: 210000 },
    { month: 'Apr', members: 290000 },
    { month: 'May', members: 380000 },
    { month: 'Jun', members: 482910 }
  ];

  const handleCreateNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle || !newsSummary) return;

    addAdminNews({
      id: Math.random().toString(),
      title: newsTitle,
      category: newsCategory,
      summary: newsSummary,
      time: 'Just now',
      source: 'Apex Admin Central',
      relatedSymbols: newsRelated ? newsRelated.split(',').map(s => s.trim().toUpperCase()) : []
    });

    setNewsTitle('');
    setNewsSummary('');
    setNewsRelated('');
  };

  const handleCreateIpo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipoCompany || !ipoDate) return;

    addAdminIpo({
      id: Math.random().toString(),
      company: ipoCompany,
      date: ipoDate,
      gmp: ipoGmp || 'N/A',
      subscription: ipoSub || '0.0x',
      status: 'Upcoming'
    });

    setIpoCompany('');
    setIpoDate('');
    setIpoGmp('');
    setIpoSub('');
  };

  const handleUpdatePrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStockPrice <= 0) return;
    updateAdminStockPrice(selectedStockSymbol, newStockPrice);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail || !newUserName) return;

    setAdminUsers(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        name: newUserName,
        email: newUserEmail,
        role: newUserRole
      }
    ]);

    setNewUserEmail('');
    setNewUserName('');
  };

  const handleRevokeUser = (id: string) => {
    setAdminUsers(prev => prev.filter(u => u.id !== id));
  };

  if (!user?.isAdmin) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center rounded-2xl border border-zinc-900 bg-zinc-950 p-6 text-center">
        <ShieldCheck className="h-12 w-12 text-rose-500 mb-3" />
        <h3 className="font-sans text-lg font-bold text-white">Access Denied</h3>
        <p className="mt-2 max-w-sm font-sans text-xs text-zinc-500 leading-relaxed">
          The Admin Suite is strictly configured for administrator profiles. Sign in using administrative credentials to unlock system operations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* ================= HEADER SECTION ================= */}
      <div className="rounded-2xl border border-amber-500/10 bg-amber-500/5 p-5 shadow-xl ring-1 ring-amber-500/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-sans text-sm font-bold text-white">System Operations & Administration Suite</h3>
            <p className="font-mono text-[10px] text-zinc-500 uppercase">Interactive control room</p>
          </div>
        </div>
        <span className="rounded-full bg-amber-500/10 px-3 py-1 font-mono text-[10px] font-bold text-amber-400 uppercase tracking-widest border border-amber-500/20">
          Root Authorized
        </span>
      </div>

      {/* ================= ROW A: SYSTEM ANALYTICS & DIRECTORY ================= */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* 1. MEMBERSHIP GROWTH CURVE */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <div className="flex items-center gap-2 mb-4">
            <ChartBar className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="font-sans text-sm font-bold text-white">Registered Members Metrics</h3>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={platformGrowthData} margin={{ top: 10, right: 5, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="growthGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d97706" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#d97706" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" stroke="#52525b" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
                <YAxis stroke="#52525b" tick={{ fontSize: 10, fontFamily: 'monospace' }} orientation="right" />
                <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="members" stroke="#d97706" strokeWidth={2} fillOpacity={1} fill="url(#growthGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. DYNAMIC PRICE ADJUSTER */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900 flex flex-col justify-between">
          <form onSubmit={handleUpdatePrice} className="space-y-4">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-zinc-900">
              <DollarSign className="h-4.5 w-4.5 text-amber-400" />
              <h3 className="font-sans text-sm font-bold text-white">Price Control Engine</h3>
            </div>

            <p className="font-sans text-xs text-zinc-400 leading-relaxed">
              Dynamically manipulate any listed equity price below. Updates ripple across client charts and portfolio calculations instantly.
            </p>

            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Select Ticker</label>
              <select
                value={selectedStockSymbol}
                onChange={(e) => {
                  setSelectedStockSymbol(e.target.value);
                  const price = stocks.find(s => s.symbol === e.target.value)?.price || 180;
                  setNewStockPrice(price);
                }}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 text-zinc-100 outline-none text-xs"
              >
                {stocks.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol} - {s.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Set Value ($)</label>
              <input
                type="number"
                step="any"
                required
                value={newStockPrice}
                onChange={(e) => setNewStockPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-mono text-sm text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center rounded-xl bg-amber-600 font-sans text-xs font-bold text-white hover:bg-amber-500 cursor-pointer"
            >
              Modify Active Valuation
            </button>
          </form>
        </div>
      </div>

      {/* ================= ROW B: BROADSHEETS & CORPORATE IPO SCHEDULERS ================= */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* 1. MOCK BROADCAST ENGINE */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <form onSubmit={handleCreateNews} className="space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-900 pb-2 mb-2">
              <Newspaper className="h-4.5 w-4.5 text-amber-400" />
              <h3 className="font-sans text-sm font-bold text-white">Mock Broadcast Center</h3>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Headline Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Federal Reserve Announces Strategic Base Rate Cut"
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-sans text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Broadsheet Class</label>
                <select
                  value={newsCategory}
                  onChange={(e) => setNewsCategory(e.target.value as any)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 text-zinc-100 outline-none text-xs"
                >
                  <option value="Market">General Market</option>
                  <option value="Company">Company</option>
                  <option value="Crypto">Crypto</option>
                  <option value="Federal Reserve">Federal Reserve</option>
                  <option value="IPO">Corporate IPO</option>
                  <option value="Earnings">Corporate Earnings</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Linked Symbols</label>
                <input
                  type="text"
                  placeholder="e.g. AAPL, MSFT"
                  value={newsRelated}
                  onChange={(e) => setNewsRelated(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Summary Details</label>
              <textarea
                required
                rows={3}
                placeholder="Type summary brief..."
                value={newsSummary}
                onChange={(e) => setNewsSummary(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-sans text-xs text-white placeholder-zinc-500 outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 font-sans text-xs font-semibold text-white hover:bg-amber-500 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" /> Broadcast Headline
            </button>
          </form>
        </div>

        {/* 2. CORPORATE IPO REGISTER SCHEDULER */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
          <form onSubmit={handleCreateIpo} className="space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-900 pb-2 mb-2">
              <Award className="h-4.5 w-4.5 text-amber-400" />
              <h3 className="font-sans text-sm font-bold text-white">IPO Scheduler Portal</h3>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Enterprise Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Acme Artificial Systems"
                value={ipoCompany}
                onChange={(e) => setIpoCompany(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-sans text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Listing Date</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jul 15"
                  value={ipoDate}
                  onChange={(e) => setIpoDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-sans text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">GMP Premium</label>
                <input
                  type="text"
                  placeholder="e.g. +$45.00"
                  value={ipoGmp}
                  onChange={(e) => setIpoGmp(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-mono text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Subscription Rate</label>
                <input
                  type="text"
                  placeholder="e.g. 14.2x"
                  value={ipoSub}
                  onChange={(e) => setIpoSub(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-2.5 font-mono text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 font-sans text-xs font-semibold text-white hover:bg-amber-500 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" /> Schedule New IPO Listing
            </button>
          </form>
        </div>
      </div>

      {/* ================= ROW C: USER ACCOUNTS DIRECTORY ================= */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-2 border-b border-zinc-900">
          <div className="flex items-center gap-2">
            <Users className="h-4.5 w-4.5 text-amber-400" />
            <h3 className="font-sans text-sm font-bold text-white">User Accounts Directory ({adminUsers.length})</h3>
          </div>
        </div>

        {/* CREATE USER ACCORDION FORM */}
        <form onSubmit={handleCreateUser} className="grid sm:grid-cols-4 gap-3 bg-black/30 p-3.5 rounded-xl border border-zinc-900 mb-4">
          <div>
            <input
              type="text"
              required
              placeholder="Name (e.g. Satish)"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-2 font-sans text-xs text-white"
            />
          </div>
          <div>
            <input
              type="email"
              required
              placeholder="Email (e.g. satish@gmail.com)"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-2 font-sans text-xs text-white"
            />
          </div>
          <div>
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-2 font-sans text-xs text-zinc-100 outline-none"
            >
              <option value="Trader">Trader</option>
              <option value="Premium Analyst">Premium Analyst</option>
              <option value="Administrator">Administrator</option>
            </select>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 font-sans text-xs font-bold text-white hover:bg-indigo-500 flex items-center justify-center gap-1 py-2 cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Register Trader
          </button>
        </form>

        {/* DIRECTORY LIST TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-900">
            <thead>
              <tr className="text-left font-mono text-[10px] uppercase text-zinc-500 tracking-wider">
                <th className="py-2.5 px-4">Account Holder Name</th>
                <th className="py-2.5 px-4">Registered Email</th>
                <th className="py-2.5 px-4">Assigned Authorization</th>
                <th className="py-2.5 px-4 text-center">Security Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-xs">
              {adminUsers.map(u => (
                <tr key={u.id} className="hover:bg-zinc-900/10">
                  <td className="py-3 px-4 font-sans font-bold text-zinc-300">{u.name}</td>
                  <td className="py-3 px-4 font-mono text-zinc-400">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`rounded px-1.5 py-0.5 font-sans font-semibold text-[9px] uppercase ${
                      u.role === 'Administrator' ? 'bg-amber-500/10 text-amber-400' : 'bg-indigo-500/10 text-indigo-400'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleRevokeUser(u.id)}
                      className="rounded p-1 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                      title="Revoke and Ban Access"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
