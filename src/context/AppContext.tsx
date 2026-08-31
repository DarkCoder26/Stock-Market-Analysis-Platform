import React, { createContext, useContext, useState, useEffect } from 'react';
import { Stock, Crypto, GlobalIndex, StockNews, EconomicEvent, IPOInfo, PortfolioAsset } from '../types.js';

interface AppContextType {
  stocks: Stock[];
  selectedStock: Stock | null;
  setSelectedStock: (stock: Stock) => void;
  indices: GlobalIndex[];
  cryptos: Crypto[];
  news: StockNews[];
  ipos: IPOInfo[];
  calendar: EconomicEvent[];
  watchlist: string[];
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  portfolio: PortfolioAsset[];
  addPortfolioAsset: (symbol: string, shares: number, buyPrice: number) => void;
  removePortfolioAsset: (symbol: string) => void;
  user: { name: string; email: string; isAdmin: boolean } | null;
  login: (email: string, name: string) => void;
  logout: () => void;
  currentTab: 'landing' | 'dashboard' | 'portfolio' | 'watchlist' | 'admin';
  setCurrentTab: (tab: 'landing' | 'dashboard' | 'portfolio' | 'watchlist' | 'admin') => void;
  priceAlerts: { symbol: string; targetPrice: number; type: 'above' | 'below'; triggered: boolean; id: string }[];
  addPriceAlert: (symbol: string, targetPrice: number, type: 'above' | 'below') => void;
  removePriceAlert: (id: string) => void;
  triggerNotification: (message: string) => void;
  notifications: { id: string; message: string; timestamp: Date }[];
  clearNotifications: () => void;
  loading: boolean;
  refreshPrices: () => Promise<void>;
  
  // Admin functions
  adminUsers: { id: string; name: string; email: string; role: string }[];
  setAdminUsers: React.Dispatch<React.SetStateAction<{ id: string; name: string; email: string; role: string }[]>>;
  addAdminNews: (item: StockNews) => void;
  addAdminIpo: (item: IPOInfo) => void;
  updateAdminStockPrice: (symbol: string, newPrice: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStock, setSelectedStockState] = useState<Stock | null>(null);
  const [indices, setIndices] = useState<GlobalIndex[]>([]);
  const [cryptos, setCryptos] = useState<Crypto[]>([]);
  const [news, setNews] = useState<StockNews[]>([]);
  const [ipos, setIpos] = useState<IPOInfo[]>([]);
  const [calendar, setCalendar] = useState<EconomicEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Views
  const [currentTab, setCurrentTab] = useState<'landing' | 'dashboard' | 'portfolio' | 'watchlist' | 'admin'>('landing');

  // Watchlist & Portfolio persistent states
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('trader_watchlist');
    return saved ? JSON.parse(saved) : ['AAPL', 'MSFT', 'NVDA', 'BTC', 'ETH'];
  });

  const [portfolio, setPortfolio] = useState<PortfolioAsset[]>(() => {
    const saved = localStorage.getItem('trader_portfolio');
    return saved ? JSON.parse(saved) : [
      { symbol: 'AAPL', name: 'Apple Inc.', type: 'stock', shares: 15, averageBuyPrice: 175.00, currentPrice: 182.50 },
      { symbol: 'MSFT', name: 'Microsoft Corporation', type: 'stock', shares: 8, averageBuyPrice: 380.00, currentPrice: 395.20 },
      { symbol: 'BTC', name: 'Bitcoin', type: 'crypto', shares: 0.15, averageBuyPrice: 58000.00, currentPrice: 63420.00 }
    ];
  });

  // User Auth persistent state
  const [user, setUser] = useState<{ name: string; email: string; isAdmin: boolean } | null>(() => {
    const saved = localStorage.getItem('trader_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Price alerts persistent state
  const [priceAlerts, setPriceAlerts] = useState<{ symbol: string; targetPrice: number; type: 'above' | 'below'; triggered: boolean; id: string }[]>(() => {
    const saved = localStorage.getItem('trader_alerts');
    return saved ? JSON.parse(saved) : [
      { id: 'a1', symbol: 'AAPL', targetPrice: 190.00, type: 'above', triggered: false },
      { id: 'a2', symbol: 'BTC', targetPrice: 60000.00, type: 'below', triggered: false }
    ];
  });

  // In-app notifications
  const [notifications, setNotifications] = useState<{ id: string; message: string; timestamp: Date }[]>([]);

  // Admin dynamic updates
  const [adminUsers, setAdminUsers] = useState<{ id: string; name: string; email: string; role: string }[]>([
    { id: 'u1', name: 'Satish Chaudhary', email: 'satishchaudhary63396@gmail.com', role: 'Administrator' },
    { id: 'u2', name: 'Sarah Connor', email: 'sconnor@cyberdyne.org', role: 'Trader' },
    { id: 'u3', name: 'Michael Burry', email: 'scion_capital@scion.com', role: 'Premium Analyst' }
  ]);

  // Toast trigger helper
  const triggerNotification = (message: string) => {
    setNotifications(prev => [
      { id: Math.random().toString(), message, timestamp: new Date() },
      ...prev
    ]);
  };

  const clearNotifications = () => setNotifications([]);

  // Fetch initial data from server
  const fetchAllData = async () => {
    try {
      const [stocksRes, indicesRes, cryptoRes, newsRes, ipoRes, calendarRes] = await Promise.all([
        fetch('/api/stocks'),
        fetch('/api/indices'),
        fetch('/api/crypto'),
        fetch('/api/news'),
        fetch('/api/ipo'),
        fetch('/api/calendar')
      ]);

      const stocksData = await stocksRes.json();
      const indicesData = await indicesRes.json();
      const cryptoData = await cryptoRes.json();
      const newsData = await newsRes.json();
      const ipoData = await ipoRes.json();
      const calendarData = await calendarRes.json();

      setStocks(stocksData);
      setIndices(indicesData);
      setCryptos(cryptoData);
      setNews(newsData);
      setIpos(ipoData);
      setCalendar(calendarData);

      // Set default selected stock if not set yet
      if (!selectedStock && stocksData.length > 0) {
        setSelectedStockState(stocksData[0]);
      } else if (selectedStock) {
        // sync currently selected stock with updated server price
        const updatedSelected = stocksData.find((s: Stock) => s.symbol === selectedStock.symbol);
        if (updatedSelected) {
          setSelectedStockState(updatedSelected);
        }
      }
    } catch (err) {
      console.error("Error fetching data from platform server:", err);
    } finally {
      setLoading(false);
    }
  };

  // Sync selected stock safely
  const setSelectedStock = (stock: Stock) => {
    setSelectedStockState(stock);
  };

  // Live prices poller (flashes price edits every 4 seconds)
  const refreshPrices = async () => {
    try {
      const stocksRes = await fetch('/api/stocks');
      const stocksData = await stocksRes.json();
      setStocks(stocksData);

      // update selected stock prices
      if (selectedStock) {
        const updatedSelected = stocksData.find((s: Stock) => s.symbol === selectedStock.symbol);
        if (updatedSelected) {
          setSelectedStockState(updatedSelected);
        }
      }

      // Sync portfolio prices
      setPortfolio(prev => {
        const updated = prev.map(asset => {
          if (asset.type === 'stock') {
            const match = stocksData.find((s: Stock) => s.symbol === asset.symbol);
            if (match) return { ...asset, currentPrice: match.price };
          }
          return asset;
        });
        localStorage.setItem('trader_portfolio', JSON.stringify(updated));
        return updated;
      });

      // Check price alerts
      priceAlerts.forEach(alert => {
        if (!alert.triggered) {
          if (alert.type === 'above') {
            const stock = stocksData.find((s: Stock) => s.symbol === alert.symbol);
            if (stock && stock.price >= alert.targetPrice) {
              triggerNotification(`🚨 ALERT: ${alert.symbol} surged above $${alert.targetPrice}! Current: $${stock.price}`);
              alert.triggered = true;
            }
          } else {
            const stock = stocksData.find((s: Stock) => s.symbol === alert.symbol);
            if (stock && stock.price <= alert.targetPrice) {
              triggerNotification(`🚨 ALERT: ${alert.symbol} dropped below $${alert.targetPrice}! Current: $${stock.price}`);
              alert.triggered = true;
            }
          }
        }
      });
      setPriceAlerts([...priceAlerts]);
    } catch (err) {
      console.warn("Pricing synchronization warning:", err);
    }
  };

  useEffect(() => {
    fetchAllData();
    // Poll for real-time adjustments
    const interval = setInterval(refreshPrices, 4000);
    return () => clearInterval(interval);
  }, [selectedStock, priceAlerts]);

  // Sync state modifications to localStorage
  useEffect(() => {
    localStorage.setItem('trader_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('trader_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem('trader_alerts', JSON.stringify(priceAlerts));
  }, [priceAlerts]);

  // Watchlist Actions
  const addToWatchlist = (symbol: string) => {
    if (!watchlist.includes(symbol)) {
      setWatchlist([...watchlist, symbol]);
      triggerNotification(`⭐️ Added ${symbol} to Watchlist`);
    }
  };

  const removeFromWatchlist = (symbol: string) => {
    setWatchlist(watchlist.filter(s => s !== symbol));
    triggerNotification(`🗑️ Removed ${symbol} from Watchlist`);
  };

  // Portfolio Actions
  const addPortfolioAsset = (symbol: string, shares: number, buyPrice: number) => {
    const isCrypto = ['BTC', 'ETH', 'SOL', 'XRP', 'DOGE', 'BNB'].includes(symbol.toUpperCase());
    const name = isCrypto 
      ? (cryptos.find(c => c.symbol === symbol)?.name || symbol)
      : (stocks.find(s => s.symbol === symbol)?.name || symbol);
    
    const currentPrice = isCrypto
      ? (cryptos.find(c => c.symbol === symbol)?.price || buyPrice)
      : (stocks.find(s => s.symbol === symbol)?.price || buyPrice);

    setPortfolio(prev => {
      const existingIdx = prev.findIndex(a => a.symbol.toUpperCase() === symbol.toUpperCase());
      let updated = [...prev];
      if (existingIdx > -1) {
        // Average up position
        const asset = prev[existingIdx];
        const newShares = asset.shares + shares;
        const newAvg = (asset.shares * asset.averageBuyPrice + shares * buyPrice) / newShares;
        updated[existingIdx] = {
          ...asset,
          shares: newShares,
          averageBuyPrice: Number(newAvg.toFixed(2)),
          currentPrice
        };
      } else {
        updated.push({
          symbol: symbol.toUpperCase(),
          name,
          type: isCrypto ? 'crypto' : 'stock',
          shares,
          averageBuyPrice: buyPrice,
          currentPrice
        });
      }
      triggerNotification(`💼 Purchased ${shares} shares of ${symbol.toUpperCase()} at $${buyPrice}`);
      return updated;
    });
  };

  const removePortfolioAsset = (symbol: string) => {
    setPortfolio(portfolio.filter(a => a.symbol !== symbol));
    triggerNotification(`💼 Liquidated full position in ${symbol}`);
  };

  // Auth Actions
  const login = (email: string, name: string) => {
    const isAdmin = email === 'satishchaudhary63396@gmail.com' || email.includes('admin');
    const profile = { name, email, isAdmin };
    setUser(profile);
    localStorage.setItem('trader_user', JSON.stringify(profile));
    triggerNotification(`👋 Welcome back, ${name}! Logged in successfully.`);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('trader_user');
    setCurrentTab('landing');
    triggerNotification(`🔒 Safely logged out of trading system.`);
  };

  // Price Alerts Actions
  const addPriceAlert = (symbol: string, targetPrice: number, type: 'above' | 'below') => {
    const newAlert = {
      id: Math.random().toString(),
      symbol: symbol.toUpperCase(),
      targetPrice,
      type,
      triggered: false
    };
    setPriceAlerts([...priceAlerts, newAlert]);
    triggerNotification(`🔔 Alert configured: Notify if ${symbol} goes ${type} $${targetPrice}`);
  };

  const removePriceAlert = (id: string) => {
    setPriceAlerts(priceAlerts.filter(a => a.id !== id));
    triggerNotification(`🔕 Price alert deleted`);
  };

  // Admin dynamic updates
  const addAdminNews = (item: StockNews) => {
    setNews(prev => [item, ...prev]);
    triggerNotification(`📰 Admin broadcasted new Market headline!`);
  };

  const addAdminIpo = (item: IPOInfo) => {
    setIpos(prev => [item, ...prev]);
    triggerNotification(`🚀 Admin scheduled new Corporate IPO registration!`);
  };

  const updateAdminStockPrice = (symbol: string, newPrice: number) => {
    setStocks(prev => {
      const match = prev.find(s => s.symbol === symbol);
      if (match) {
        match.price = newPrice;
        match.change = Number((newPrice - match.open).toFixed(2));
        match.changePercent = Number(((match.change / match.open) * 100).toFixed(2));
      }
      return [...prev];
    });
    triggerNotification(`⚙️ Admin updated price for ${symbol} to $${newPrice}`);
  };

  return (
    <AppContext.Provider value={{
      stocks,
      selectedStock,
      setSelectedStock,
      indices,
      cryptos,
      news,
      ipos,
      calendar,
      watchlist,
      addToWatchlist,
      removeFromWatchlist,
      portfolio,
      addPortfolioAsset,
      removePortfolioAsset,
      user,
      login,
      logout,
      currentTab,
      setCurrentTab,
      priceAlerts,
      addPriceAlert,
      removePriceAlert,
      triggerNotification,
      notifications,
      clearNotifications,
      loading,
      refreshPrices,
      adminUsers,
      setAdminUsers,
      addAdminNews,
      addAdminIpo,
      updateAdminStockPrice
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside an AppProvider');
  return context;
};
