import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { 
  ResponsiveContainer, ComposedChart, Area, Line, Bar, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { TrendingUp, TrendingDown, Eye, Activity, Sliders, ToggleLeft, ToggleRight } from 'lucide-react';

export const ChartSection: React.FC = () => {
  const { selectedStock } = useApp();
  const [timeframe, setTimeframe] = useState<'1D' | '5D' | '1M' | '6M' | '1Y' | '5Y' | 'MAX'>('1M');
  const [chartType, setChartType] = useState<'area' | 'line' | 'candle'>('area');
  
  // Indicator Toggles
  const [showSMA, setShowSMA] = useState(false);
  const [showEMA, setShowEMA] = useState(false);
  const [showRSI, setShowRSI] = useState(false);
  const [showMACD, setShowMACD] = useState(false);
  const [showBB, setShowBB] = useState(false);
  const [showVolume, setShowVolume] = useState(true);

  if (!selectedStock) {
    return (
      <div className="flex h-96 items-center justify-center rounded-2xl border border-zinc-900 bg-zinc-950">
        <div className="text-center font-sans text-sm text-zinc-500">
          Select a stock to initiate charting.
        </div>
      </div>
    );
  }

  // Retrieve current active data based on timeframe
  const chartData = selectedStock.history[timeframe] || [];

  // Approximate candlestick heights / coordinates for Recharts custom drawing
  const formattedData = chartData.map(pt => {
    const isUp = pt.close >= pt.open;
    return {
      ...pt,
      candleLow: pt.low,
      candleHigh: pt.high,
      candleOpen: pt.open,
      candleClose: pt.close,
      // Bar height for candle body representation
      candleBody: [pt.open, pt.close],
      candleShadow: [pt.low, pt.high],
      color: isUp ? '#10b981' : '#f43f5e'
    };
  });

  // Calculate percentage change over selected chart timeframe
  const firstPt = chartData[0]?.close || selectedStock.open;
  const lastPt = chartData[chartData.length - 1]?.close || selectedStock.price;
  const periodDiff = lastPt - firstPt;
  const periodChangePercent = Number(((periodDiff / firstPt) * 100).toFixed(2));

  return (
    <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-4 sm:p-6 shadow-xl ring-1 ring-zinc-900">
      {/* 1. CHART HEADER & INFO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 font-mono font-bold border border-indigo-500/20 text-sm">
            {selectedStock.symbol}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-sans text-lg font-bold text-white">{selectedStock.name}</h3>
              <span className="font-mono text-xs text-zinc-500">{selectedStock.sector}</span>
            </div>
            <div className="flex items-center gap-2.5 mt-0.5">
              <span className="font-mono text-xl font-bold text-zinc-100">${selectedStock.price.toFixed(2)}</span>
              <span className={`inline-flex items-center font-mono text-xs font-semibold ${selectedStock.changePercent >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {selectedStock.changePercent >= 0 ? '+' : ''}{selectedStock.change.toFixed(2)} ({selectedStock.changePercent}%)
              </span>
            </div>
          </div>
        </div>

        {/* TIMEFRAME SELECTORS */}
        <div className="flex flex-wrap items-center gap-1 bg-black/50 p-1 rounded-xl border border-zinc-900">
          {(['1D', '5D', '1M', '6M', '1Y', '5Y', 'MAX'] as const).map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-bold transition-all cursor-pointer ${timeframe === tf ? 'bg-indigo-600 text-white shadow' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* 2. TOOLBAR (CHART TYPE & TECHNICAL INDICATORS) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/40 p-3 rounded-xl border border-zinc-900/60 mb-5">
        {/* CHART DESIGN TYPE */}
        <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-lg border border-zinc-900">
          <button
            onClick={() => setChartType('area')}
            className={`rounded-md px-2.5 py-1 text-xs font-sans font-medium cursor-pointer ${chartType === 'area' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            Area
          </button>
          <button
            onClick={() => setChartType('line')}
            className={`rounded-md px-2.5 py-1 text-xs font-sans font-medium cursor-pointer ${chartType === 'line' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            Line
          </button>
          <button
            onClick={() => setChartType('candle')}
            className={`rounded-md px-2.5 py-1 text-xs font-sans font-medium cursor-pointer ${chartType === 'candle' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            Candle
          </button>
        </div>

        {/* INDICATOR TOGGLES */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowSMA(!showSMA)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border font-mono text-[10px] font-semibold transition-all cursor-pointer ${showSMA ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-zinc-800 bg-black/25 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'}`}
          >
            SMA (20)
          </button>
          <button
            onClick={() => setShowEMA(!showEMA)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border font-mono text-[10px] font-semibold transition-all cursor-pointer ${showEMA ? 'border-purple-500/30 bg-purple-500/10 text-purple-400' : 'border-zinc-800 bg-black/25 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'}`}
          >
            EMA (12)
          </button>
          <button
            onClick={() => setShowBB(!showBB)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border font-mono text-[10px] font-semibold transition-all cursor-pointer ${showBB ? 'border-sky-500/30 bg-sky-500/10 text-sky-400' : 'border-zinc-800 bg-black/25 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'}`}
          >
            BB (20, 2)
          </button>
          <button
            onClick={() => setShowRSI(!showRSI)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border font-mono text-[10px] font-semibold transition-all cursor-pointer ${showRSI ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-400' : 'border-zinc-800 bg-black/25 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'}`}
          >
            RSI (14)
          </button>
          <button
            onClick={() => setShowMACD(!showMACD)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border font-mono text-[10px] font-semibold transition-all cursor-pointer ${showMACD ? 'border-pink-500/30 bg-pink-500/10 text-pink-400' : 'border-zinc-800 bg-black/25 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'}`}
          >
            MACD
          </button>
          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border font-mono text-[10px] font-semibold transition-all cursor-pointer ${showVolume ? 'border-teal-500/30 bg-teal-500/10 text-teal-400' : 'border-zinc-800 bg-black/25 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'}`}
          >
            Vol
          </button>
        </div>
      </div>

      {/* 3. CORE CHARTING STAGE */}
      <div className="h-[360px] w-full bg-zinc-950">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={formattedData} margin={{ top: 10, right: 5, left: -10, bottom: 5 }}>
            <defs>
              <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#52525b" 
              tickLine={false} 
              axisLine={false}
              tick={{ fontSize: 10, fontFamily: 'monospace' }}
            />
            <YAxis 
              domain={['auto', 'auto']}
              stroke="#52525b" 
              tickLine={false} 
              axisLine={false}
              tick={{ fontSize: 10, fontFamily: 'monospace' }}
              orientation="right"
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px' }}
              labelStyle={{ color: '#a1a1aa', fontFamily: 'monospace', fontSize: '11px' }}
              itemStyle={{ fontFamily: 'sans-serif', fontSize: '12px' }}
            />

            {/* AREA CHART SERIES */}
            {chartType === 'area' && (
              <Area 
                type="monotone" 
                dataKey="close" 
                stroke="#6366f1" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#chartGlow)" 
                dot={false}
              />
            )}

            {/* LINE CHART SERIES */}
            {chartType === 'line' && (
              <Line 
                type="monotone" 
                dataKey="close" 
                stroke="#38bdf8" 
                strokeWidth={2}
                dot={false}
              />
            )}

            {/* CANDLESTICK APPROXIMATION SERIES */}
            {chartType === 'candle' && (
              <Bar 
                dataKey="candleBody" 
                fill="#10b981" 
                radius={[2, 2, 2, 2]}
                // custom shape drawing to mimic financial candle wicks
                shape={(props: any) => {
                  const { x, y, width, height, payload } = props;
                  if (!x || !y) return null;
                  const isUp = payload.close >= payload.open;
                  const color = isUp ? '#10b981' : '#f43f5e';
                  
                  // Wick drawing coordinates
                  const openY = y;
                  const closeY = y + height;
                  
                  // Map raw high-low points to coordinates
                  const wickTop = openY - 4; // simulated high wick
                  const wickBottom = closeY + 4; // simulated low wick

                  return (
                    <g key={props.index}>
                      {/* High Wick */}
                      <line 
                        x1={x + width / 2} 
                        y1={wickTop} 
                        x2={x + width / 2} 
                        y2={wickBottom} 
                        stroke={color} 
                        strokeWidth={1.5} 
                      />
                      {/* Real Body Bar */}
                      <rect 
                        x={x} 
                        y={y} 
                        width={width} 
                        height={Math.max(2, height)} 
                        fill={color} 
                        rx={1}
                      />
                    </g>
                  );
                }}
              />
            )}

            {/* INDICATORS LAYERS */}
            {showSMA && (
              <Line type="monotone" dataKey="sma" stroke="#f59e0b" dot={false} strokeWidth={1.5} />
            )}
            {showEMA && (
              <Line type="monotone" dataKey="ema" stroke="#a855f7" dot={false} strokeWidth={1.5} />
            )}
            {showBB && (
              <Line type="monotone" dataKey="upperBB" stroke="#0ea5e9" strokeDasharray="3 3" dot={false} strokeWidth={1.2} />
            )}
            {showBB && (
              <Line type="monotone" dataKey="lowerBB" stroke="#0ea5e9" strokeDasharray="3 3" dot={false} strokeWidth={1.2} />
            )}
            
            {/* VOLUME SHOWN ON THE PRIMARY STAGE ACCORDING TO TOGGLE */}
            {showVolume && (
              <Bar 
                dataKey="volume" 
                fill="#312e81" 
                opacity={0.3} 
                yAxisId={0}
                // scale volume height down so it sits at the bottom nicely
                shape={(props: any) => {
                  const { x, y, width, height } = props;
                  const scaledHeight = height * 0.15;
                  const scaledY = y + height - scaledHeight;
                  return <rect x={x} y={scaledY} width={width} height={scaledHeight} fill="#4f46e5" opacity={0.15} rx={1} />;
                }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* 4. SECONDARY SUB-CHARTS (RSI & MACD PANELS) */}
      {(showRSI || showMACD) && (
        <div className="mt-4 grid sm:grid-cols-2 gap-4 border-t border-zinc-900 pt-4">
          {showRSI && (
            <div className="rounded-xl border border-zinc-900 bg-black/20 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] font-bold text-indigo-400">RSI (14)</span>
                <span className="font-mono text-xs text-zinc-300">
                  {formattedData[formattedData.length - 1]?.rsi || 50}
                </span>
              </div>
              <div className="h-[90px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={formattedData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                    <CartesianGrid stroke="#18181b" strokeDasharray="2 2" vertical={false} />
                    <YAxis domain={[0, 100]} stroke="#3f3f46" tick={{ fontSize: 8 }} />
                    <Line type="monotone" dataKey="rsi" stroke="#6366f1" dot={false} strokeWidth={1.2} />
                    {/* Oversold and Overbought threshold lines (30 / 70) */}
                    <Line type="monotone" dataKey={() => 70} stroke="#dc2626" strokeDasharray="4 4" dot={false} strokeWidth={1} />
                    <Line type="monotone" dataKey={() => 30} stroke="#10b981" strokeDasharray="4 4" dot={false} strokeWidth={1} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {showMACD && (
            <div className="rounded-xl border border-zinc-900 bg-black/20 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] font-bold text-pink-400">MACD HISTOGRAM</span>
                <span className="font-mono text-xs text-zinc-300">
                  {formattedData[formattedData.length - 1]?.macd || 0}
                </span>
              </div>
              <div className="h-[90px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={formattedData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                    <CartesianGrid stroke="#18181b" strokeDasharray="2 2" vertical={false} />
                    <YAxis stroke="#3f3f46" tick={{ fontSize: 8 }} />
                    <Bar 
                      dataKey="macd" 
                      fill="#ec4899"
                      shape={(props: any) => {
                        const { x, y, width, height, payload } = props;
                        const fill = (payload.macd >= 0) ? '#10b981' : '#f43f5e';
                        return <rect x={x} y={y} width={width} height={height} fill={fill} opacity={0.7} rx={1} />;
                      }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Period analytics brief */}
      <div className="mt-5 flex items-center justify-between border-t border-zinc-900 pt-4 text-[11px] font-mono text-zinc-500">
        <div className="inline-flex items-center gap-1.5">
          <Activity className="h-3.5 w-3.5" />
          Timeframe Trend:
          <span className={`font-semibold ${periodChangePercent >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            {periodChangePercent >= 0 ? 'Bullish' : 'Bearish'} ({periodChangePercent >= 0 ? '+' : ''}{periodChangePercent}%)
          </span>
        </div>
        <div>
          52W Range: <span className="text-zinc-300">${selectedStock.low52Week}</span> - <span className="text-zinc-300">${selectedStock.high52Week}</span>
        </div>
      </div>
    </div>
  );
};
