/**
 * Shared Type Definitions for Stock Market Analysis Platform
 */

export interface PricePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  // Indicators calculated on-the-fly or pre-calculated
  sma?: number;
  ema?: number;
  rsi?: number;
  macd?: number;
  upperBB?: number;
  lowerBB?: number;
}

export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap: number;
  peRatio: number;
  dividendYield: number;
  eps: number;
  volume: number;
  high52Week: number;
  low52Week: number;
  open: number;
  close: number;
  history: {
    "1D": PricePoint[];
    "5D": PricePoint[];
    "1M": PricePoint[];
    "6M": PricePoint[];
    "1Y": PricePoint[];
    "5Y": PricePoint[];
    "MAX": PricePoint[];
  };
}

export interface Crypto {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  history: PricePoint[];
}

export interface GlobalIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface StockNews {
  id: string;
  title: string;
  category: 'Company' | 'Market' | 'Global Economy' | 'Cryptocurrency' | 'IPO' | 'Earnings' | 'Fed';
  source: string;
  time: string;
  summary: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  symbolRelated?: string;
}

export interface EconomicEvent {
  id: string;
  event: string;
  date: string;
  importance: 'High' | 'Medium' | 'Low';
  actual: string;
  forecast: string;
  previous: string;
}

export interface IPOInfo {
  id: string;
  company: string;
  status: 'Upcoming' | 'Open' | 'Closed';
  date: string;
  priceBand: string;
  gmp: string; // Grey Market Premium
  subscription: string; // Subscription level, e.g., "14.2x"
}

export interface AIPrediction {
  symbol: string;
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number; // 0 - 100
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  trend: string; // e.g., "Bullish Consolidation"
  targetPrice: number;
  technicalAnalysis: string;
  fundamentalAnalysis: string;
  recommendation: string;
}

export interface PortfolioAsset {
  symbol: string;
  name: string;
  type: 'stock' | 'crypto';
  shares: number;
  averageBuyPrice: number;
  currentPrice: number;
}
