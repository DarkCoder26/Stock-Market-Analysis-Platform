import { Stock, PricePoint, Crypto, GlobalIndex, StockNews, EconomicEvent, IPOInfo } from './types.js';

// Helper to generate random walk for stock prices
function generateHistory(
  basePrice: number,
  pointsCount: number,
  volatility: number = 0.015,
  trend: number = 0.0002
): PricePoint[] {
  const history: PricePoint[] = [];
  let currentPrice = basePrice * 0.8; // Start slightly lower for historical growth
  
  // Date tracking
  const date = new Date();
  date.setDate(date.getDate() - pointsCount);

  for (let i = 0; i < pointsCount; i++) {
    const changePercent = (Math.random() - 0.5) * 2 * volatility + trend;
    const open = currentPrice;
    const close = currentPrice * (1 + changePercent);
    const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.5);
    const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.5);
    const volume = Math.floor(100000 + Math.random() * 5000000);

    date.setDate(date.getDate() + 1);
    const timeStr = date.toISOString().split('T')[0];

    history.push({
      time: timeStr,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });

    currentPrice = close;
  }

  // Inject technical indicators
  calculateTechnicalIndicators(history);

  return history;
}

// Calculate indicators: SMA, EMA, RSI, MACD, Bollinger Bands
function calculateTechnicalIndicators(history: PricePoint[]) {
  const n = history.length;
  if (n === 0) return;

  // 1. SMA (20 period)
  const smaPeriod = 20;
  for (let i = 0; i < n; i++) {
    if (i >= smaPeriod - 1) {
      let sum = 0;
      for (let j = 0; j < smaPeriod; j++) {
        sum += history[i - j].close;
      }
      history[i].sma = Number((sum / smaPeriod).toFixed(2));
    } else {
      history[i].sma = history[i].close; // fallback
    }
  }

  // 2. EMA (12 period)
  const emaPeriod = 12;
  const k = 2 / (emaPeriod + 1);
  let prevEma = history[0].close;
  history[0].ema = prevEma;
  for (let i = 1; i < n; i++) {
    const currentEma = history[i].close * k + prevEma * (1 - k);
    history[i].ema = Number(currentEma.toFixed(2));
    prevEma = currentEma;
  }

  // 3. Bollinger Bands (20 period, 2 Standard Deviations)
  const bbPeriod = 20;
  for (let i = 0; i < n; i++) {
    if (i >= bbPeriod - 1) {
      let sum = 0;
      for (let j = 0; j < bbPeriod; j++) {
        sum += history[i - j].close;
      }
      const mean = sum / bbPeriod;
      
      let variance = 0;
      for (let j = 0; j < bbPeriod; j++) {
        variance += Math.pow(history[i - j].close - mean, 2);
      }
      const stdDev = Math.sqrt(variance / bbPeriod);
      
      history[i].upperBB = Number((mean + 2 * stdDev).toFixed(2));
      history[i].lowerBB = Number((mean - 2 * stdDev).toFixed(2));
    } else {
      history[i].upperBB = Number((history[i].close * 1.05).toFixed(2));
      history[i].lowerBB = Number((history[i].close * 0.95).toFixed(2));
    }
  }

  // 4. RSI (14 period Simple approximation)
  const rsiPeriod = 14;
  for (let i = 0; i < n; i++) {
    if (i >= rsiPeriod) {
      let gains = 0;
      let losses = 0;
      for (let j = 0; j < rsiPeriod; j++) {
        const diff = history[i - j].close - history[i - j - 1].close;
        if (diff > 0) gains += diff;
        else losses -= diff;
      }
      const rs = losses === 0 ? 100 : gains / losses;
      history[i].rsi = Number((100 - 100 / (1 + rs)).toFixed(1));
    } else {
      history[i].rsi = 50; // Neutral baseline
    }
  }

  // 5. MACD (12-26 period with 9 period signal)
  // Re-calculate EMA 12 and EMA 26
  const k12 = 2 / 13;
  const k26 = 2 / 27;
  const k9 = 2 / 10;
  let ema12 = history[0].close;
  let ema26 = history[0].close;
  let macdHistory: number[] = [];

  for (let i = 0; i < n; i++) {
    ema12 = history[i].close * k12 + ema12 * (1 - k12);
    ema26 = history[i].close * k26 + ema26 * (1 - k26);
    const macdVal = ema12 - ema26;
    macdHistory.push(macdVal);
  }

  let macdSignal = macdHistory[0];
  for (let i = 0; i < n; i++) {
    macdSignal = macdHistory[i] * k9 + macdSignal * (1 - k9);
    history[i].macd = Number((macdHistory[i] - macdSignal).toFixed(3)); // Histogram or line
  }
}

// Generate intra-day 1D history (hourly points for normal trading session, e.g., 9:30 AM to 4:00 PM)
function generateIntradayHistory(basePrice: number, volatility: number = 0.005): PricePoint[] {
  const history: PricePoint[] = [];
  let currentPrice = basePrice * (1 + (Math.random() - 0.5) * 0.01); // start close to base price
  
  const startHour = 9.5; // 9:30 AM
  const totalPoints = 30; // 30 ticks across the trading day

  for (let i = 0; i < totalPoints; i++) {
    const elapsedHours = (i / totalPoints) * 6.5; // trading day is 6.5 hours
    const currentHour = startHour + elapsedHours;
    const h = Math.floor(currentHour);
    const m = Math.floor((currentHour - h) * 60);
    const timeStr = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

    const changePercent = (Math.random() - 0.5) * 2 * volatility;
    const open = currentPrice;
    const close = currentPrice * (1 + changePercent);
    const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.2);
    const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.2);
    const volume = Math.floor(5000 + Math.random() * 250000);

    history.push({
      time: timeStr,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });

    currentPrice = close;
  }

  // technical indicator fallbacks for short 1D
  history.forEach((pt, i) => {
    pt.sma = pt.close;
    pt.ema = pt.close;
    pt.upperBB = Number((pt.close * 1.01).toFixed(2));
    pt.lowerBB = Number((pt.close * 0.99).toFixed(2));
    pt.rsi = 45 + Math.random() * 10;
    pt.macd = (Math.random() - 0.5) * 0.1;
  });

  return history;
}

// Define the core stock configurations
export const STOCKS_METADATA = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 182.50, volatility: 0.012, trend: 0.00015, marketCap: 2850000000000, peRatio: 28.5, dividendYield: 0.52, eps: 6.42 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology', price: 395.20, volatility: 0.011, trend: 0.00020, marketCap: 2940000000000, peRatio: 36.1, dividendYield: 0.75, eps: 11.02 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', price: 145.10, volatility: 0.014, trend: 0.00018, marketCap: 1810000000000, peRatio: 25.4, dividendYield: 0.0, eps: 5.72 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Goods', price: 175.40, volatility: 0.016, trend: 0.00017, marketCap: 1820000000000, peRatio: 41.2, dividendYield: 0.0, eps: 4.25 },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automobile', price: 198.80, volatility: 0.028, trend: 0.00025, marketCap: 630000000000, peRatio: 65.8, dividendYield: 0.0, eps: 3.02 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology', price: 875.12, volatility: 0.035, trend: 0.00055, marketCap: 2180000000000, peRatio: 72.3, dividendYield: 0.02, eps: 12.10 },
  { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Technology', price: 485.40, volatility: 0.020, trend: 0.00022, marketCap: 1240000000000, peRatio: 32.7, dividendYield: 0.41, eps: 14.85 },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Banking', price: 190.50, volatility: 0.010, trend: 0.00011, marketCap: 548000000000, peRatio: 12.1, dividendYield: 2.20, eps: 15.74 },
  { symbol: 'UNH', name: 'UnitedHealth Group Inc.', sector: 'Healthcare', price: 495.60, volatility: 0.009, trend: 0.00013, marketCap: 458000000000, peRatio: 20.2, dividendYield: 1.51, eps: 24.53 },
  { symbol: 'XOM', name: 'Exxon Mobil Corp.', sector: 'Energy', price: 112.30, volatility: 0.015, trend: 0.00008, marketCap: 445000000000, peRatio: 11.5, dividendYield: 3.38, eps: 9.76 }
];

// In-Memory cache of full simulated stocks
let cachedStocks: Stock[] = [];

export function getSimulatedStocks(): Stock[] {
  if (cachedStocks.length > 0) {
    // Return with minor price fluctuations on current day/prices
    return cachedStocks.map(stock => {
      // Simulate microscopic tick change
      const drift = (Math.random() - 0.495) * 0.001; // slight positive bias over time
      const oldPrice = stock.price;
      const newPrice = Number((stock.price * (1 + drift)).toFixed(2));
      const change = Number((newPrice - stock.open).toFixed(2));
      const changePercent = Number(((change / stock.open) * 100).toFixed(2));
      
      // Update historical tail
      const dailyHistory = [...stock.history["1D"]];
      if (dailyHistory.length > 0) {
        const lastPt = dailyHistory[dailyHistory.length - 1];
        lastPt.close = newPrice;
        lastPt.high = Math.max(lastPt.high, newPrice);
        lastPt.low = Math.min(lastPt.low, newPrice);
      }

      return {
        ...stock,
        price: newPrice,
        change,
        changePercent,
        history: {
          ...stock.history,
          "1D": dailyHistory
        }
      };
    });
  }

  // Generate complete cache
  cachedStocks = STOCKS_METADATA.map(meta => {
    // Generate different histories
    const maxHistory = generateHistory(meta.price, 365, meta.volatility, meta.trend); // 1 Year daily data
    const lastPrice = maxHistory[maxHistory.length - 1].close;
    const initialPrice = maxHistory[0].close;
    
    // For MAX, generate over 1000 days
    const maxDataLong = generateHistory(meta.price, 1000, meta.volatility, meta.trend);
    
    // Make 1D, 5D, 1M, 6M, 1Y, 5Y configurations
    const history1D = generateIntradayHistory(lastPrice, meta.volatility * 0.3);
    const history5D = maxHistory.slice(-5);
    const history1M = maxHistory.slice(-30);
    const history6M = maxHistory.slice(-180);
    const history1Y = maxHistory;
    
    // For 5Y, we'll sample a larger random walk
    const history5Y = generateHistory(meta.price, 500, meta.volatility * 1.5, meta.trend * 1.5);
    
    // Open is yesterday's close or initial session price
    const openPrice = history1D[0]?.open || lastPrice * 0.99;
    const change = Number((lastPrice - openPrice).toFixed(2));
    const changePercent = Number(((change / openPrice) * 100).toFixed(2));

    return {
      symbol: meta.symbol,
      name: meta.name,
      sector: meta.sector,
      price: lastPrice,
      change,
      changePercent,
      marketCap: meta.marketCap,
      peRatio: meta.peRatio,
      dividendYield: meta.dividendYield,
      eps: meta.eps,
      volume: Math.floor(meta.marketCap / meta.price * 0.005), // scaled volume
      high52Week: Number((lastPrice * 1.25).toFixed(2)),
      low52Week: Number((lastPrice * 0.75).toFixed(2)),
      open: openPrice,
      close: lastPrice,
      history: {
        "1D": history1D,
        "5D": history5D,
        "1M": history1M,
        "6M": history6M,
        "1Y": history1Y,
        "5Y": history5Y,
        "MAX": maxDataLong
      }
    };
  });

  return cachedStocks;
}

// Global market indices generator
export function getGlobalIndices(): GlobalIndex[] {
  const stocks = getSimulatedStocks();
  
  // Calculate index values based on stock aggregates + random index weights
  const nasdaqChange = stocks.filter(s => s.sector === 'Technology').reduce((acc, s) => acc + s.changePercent, 0) / 5;
  const nyseChange = stocks.reduce((acc, s) => acc + s.changePercent, 0) / stocks.length;
  
  return [
    { symbol: '.IXIC', name: 'NASDAQ Composite', price: 16120.45, change: Number((16120.45 * (nasdaqChange / 100)).toFixed(2)), changePercent: Number(nasdaqChange.toFixed(2)) },
    { symbol: '.DJI', name: 'Dow Jones Industrial', price: 38989.84, change: Number((38989.84 * (nyseChange * 0.8 / 100)).toFixed(2)), changePercent: Number((nyseChange * 0.8).toFixed(2)) },
    { symbol: '.INX', name: 'S&P 500 Index', price: 5137.08, change: Number((5137.08 * (nyseChange / 100)).toFixed(2)), changePercent: Number(nyseChange.toFixed(2)) },
    { symbol: 'NYSE', name: 'NYSE Composite', price: 17822.40, change: Number((17822.40 * (nyseChange * 0.9 / 100)).toFixed(2)), changePercent: Number((nyseChange * 0.9).toFixed(2)) },
    { symbol: 'FTSE', name: 'FTSE 100 Index', price: 7640.33, change: -12.40, changePercent: -0.16 },
    { symbol: 'N225', name: 'Nikkei 225', price: 39910.82, change: 742.10, changePercent: 1.90 },
    { symbol: 'HSI', name: 'Hang Seng Index', price: 16589.44, change: -156.20, changePercent: -0.93 },
    { symbol: 'NSEI', name: 'Nifty 50', price: 22378.40, change: 117.80, changePercent: 0.53 },
    { symbol: 'BSESN', name: 'BSE Sensex', price: 73806.15, change: 396.22, changePercent: 0.54 }
  ];
}

// Cryptocurrencies generator
export function getCryptocurrencies(): Crypto[] {
  const btcHistory = generateHistory(62000, 30, 0.04, 0.001);
  const ethHistory = generateHistory(3400, 30, 0.045, 0.0008);
  const solHistory = generateHistory(130, 30, 0.06, 0.002);
  const xrpHistory = generateHistory(0.58, 30, 0.035, -0.0001);
  const dogeHistory = generateHistory(0.14, 30, 0.08, 0.003);
  const bnbHistory = generateHistory(410, 30, 0.035, 0.0005);

  const drift = () => (Math.random() - 0.49) * 0.003; // highly volatile crypto fluctuations

  return [
    { symbol: 'BTC', name: 'Bitcoin', price: Number((63420 * (1 + drift())).toFixed(2)), change: 1420.50, changePercent: 2.29, volume: 28400000000, history: btcHistory },
    { symbol: 'ETH', name: 'Ethereum', price: Number((3485 * (1 + drift())).toFixed(2)), change: 95.20, changePercent: 2.81, volume: 15100000000, history: ethHistory },
    { symbol: 'SOL', name: 'Solana', price: Number((134.80 * (1 + drift())).toFixed(2)), change: 8.40, changePercent: 6.65, volume: 4200000000, history: solHistory },
    { symbol: 'XRP', name: 'Ripple', price: Number((0.59 * (1 + drift())).toFixed(4)), change: -0.0120, changePercent: -1.99, volume: 1200000000, history: xrpHistory },
    { symbol: 'DOGE', name: 'Dogecoin', price: Number((0.1450 * (1 + drift())).toFixed(4)), change: 0.0150, changePercent: 11.54, volume: 2500000000, history: dogeHistory },
    { symbol: 'BNB', name: 'Binance Coin', price: Number((415.50 * (1 + drift())).toFixed(2)), change: 2.10, changePercent: 0.51, volume: 1800000000, history: bnbHistory }
  ];
}

// Financial news stories feed
export function getFinancialNews(): StockNews[] {
  return [
    {
      id: 'n1',
      title: 'NVIDIA Market Cap Surges Past $2.1T as AI Hardware Demand Skyrockets',
      category: 'Company',
      source: 'Bloomberg',
      time: '15 mins ago',
      summary: 'Tech titan NVIDIA hits a monumental milestone, supported by exponential demand for its Blackwell AI processor architectures and massive enterprise purchases.',
      sentiment: 'positive',
      symbolRelated: 'NVDA'
    },
    {
      id: 'n2',
      title: 'Federal Reserve Signals Interest Rates Will Remain Steady Amid Resilient Inflation',
      category: 'Fed',
      source: 'Yahoo Finance',
      time: '45 mins ago',
      summary: 'Chairman Jerome Powell stated that current economic strength allows the FOMC to hold interest rates at their 23-year high to secure long-term price stability.',
      sentiment: 'neutral'
    },
    {
      id: 'n3',
      title: 'Apple Unveils On-Device generative AI Roadmap for iOS update at WWDC preview',
      category: 'Company',
      source: 'Wall Street Journal',
      time: '1 hour ago',
      summary: 'Apple intends to integrate secure, on-device generative AI features directly into the core system, providing users with a hyper-personalized ecosystem.',
      sentiment: 'positive',
      symbolRelated: 'AAPL'
    },
    {
      id: 'n4',
      title: 'Bitcoin Surpasses $63,000 Milestone, Igniting Altcoin Rally across Solana and Meme coins',
      category: 'Cryptocurrency',
      source: 'CoinDesk',
      time: '2 hours ago',
      summary: 'Robust inflows into institutional Spot ETFs propel Bitcoin price higher, dragging Ethereum, Solana, and speculative meme coins upwards.',
      sentiment: 'positive',
      symbolRelated: 'BTC'
    },
    {
      id: 'n5',
      title: 'Upcoming Tech IPOs Face Intense Valuation Scrutiny in Post-High-Interest Era',
      category: 'IPO',
      source: 'Financial Times',
      time: '3 hours ago',
      summary: 'Venture-backed startups preparing for listings are pricing conservative bands as institutional investors prioritize earnings over growth.',
      sentiment: 'neutral'
    },
    {
      id: 'n6',
      title: 'Tesla Facing Supply Chain Bottlenecks in European Gigafactory Production',
      category: 'Company',
      source: 'Reuters',
      time: '4 hours ago',
      summary: 'Tesla temporary halts model production in Berlin Gigafactory due to shipping delays in transit routes, impacting Q2 delivery projections.',
      sentiment: 'negative',
      symbolRelated: 'TSLA'
    },
    {
      id: 'n7',
      title: 'Global Chip Supply Chain Diversity Boosted as New Foundries Open in Arizona',
      category: 'Global Economy',
      source: 'Bloomberg',
      time: '5 hours ago',
      summary: 'Bilateral subsidies secure major fabrication expansions, reducing concentration of semiconductor dependencies and boosting tech stability.',
      sentiment: 'positive'
    },
    {
      id: 'n8',
      title: 'JPMorgan Reports Record Q1 Earnings Exceeding Analyst Projections',
      category: 'Earnings',
      source: 'CNBC',
      time: '6 hours ago',
      summary: 'JPMorgan Chase CEO Jamie Dimon announces strong net interest incomes and solid investment banking performances, highlighting resilient consumer balance sheets.',
      sentiment: 'positive',
      symbolRelated: 'JPM'
    }
  ];
}

// Upcoming IPO releases
export function getIPOList(): IPOInfo[] {
  return [
    { id: 'ipo1', company: 'Reddit, Inc.', status: 'Open', date: 'Jul 15, 2026', priceBand: '$31 - $34', gmp: '+35%', subscription: '12.4x' },
    { id: 'ipo2', company: 'Rubrik Cybersecurity', status: 'Upcoming', date: 'Jul 28, 2026', priceBand: '$28 - $31', gmp: '+15%', subscription: 'Pending' },
    { id: 'ipo3', company: 'Astera Labs', status: 'Closed', date: 'Jun 20, 2026', priceBand: '$36 - $38', gmp: '+68%', subscription: '42.1x' },
    { id: 'ipo4', company: 'Waystar Holding Corp.', status: 'Upcoming', date: 'Aug 10, 2026', priceBand: '$20 - $23', gmp: '+8%', subscription: '0.8x' },
    { id: 'ipo5', company: 'Zeta Global', status: 'Closed', date: 'May 15, 2026', priceBand: '$14 - $16', gmp: '+12%', subscription: '3.5x' }
  ];
}

// Economic indicator calendar
export function getEconomicCalendar(): EconomicEvent[] {
  return [
    { id: 'e1', event: 'US CPI inflation Rate (YoY)', date: 'Jul 10, 2026', importance: 'High', actual: 'Pending', forecast: '3.1%', previous: '3.2%' },
    { id: 'e2', event: 'Federal Reserve Interest Rate Decision', date: 'Jul 16, 2026', importance: 'High', actual: 'Pending', forecast: '5.25%', previous: '5.25%' },
    { id: 'e3', event: 'US Unemployment Rate', date: 'Jul 04, 2026', importance: 'High', actual: 'Pending', forecast: '3.9%', previous: '3.8%' },
    { id: 'e4', event: 'US GDP Growth Rate (QoQ Advance)', date: 'Jul 22, 2026', importance: 'Medium', actual: 'Pending', forecast: '2.1%', previous: '2.2%' },
    { id: 'e5', event: 'Initial Jobless Claims (Weekly)', date: 'Jul 02, 2026', importance: 'Low', actual: '215K', forecast: '212K', previous: '210K' }
  ];
}
