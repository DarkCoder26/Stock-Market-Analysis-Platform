import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { Newspaper, Flame, Calendar, Globe, BookOpen, Clock, Tag } from 'lucide-react';

export const NewsFeed: React.FC = () => {
  const { news } = useApp();
  const [activeCategory, setActiveCategory] = useState<'All' | 'Company' | 'Market' | 'Crypto' | 'Federal Reserve' | 'IPO' | 'Earnings'>('All');

  const categories = ['All', 'Company', 'Market', 'Crypto', 'Federal Reserve', 'IPO', 'Earnings'] as const;

  const filteredNews = news.filter(item => {
    if (activeCategory === 'All') return true;
    return item.category === activeCategory;
  });

  return (
    <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-5 shadow-xl ring-1 ring-zinc-900">
      
      {/* HEADER & TABS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4 mb-6">
        <div className="flex items-center gap-2">
          <Newspaper className="h-4.5 w-4.5 text-indigo-400" />
          <h3 className="font-sans text-sm font-bold text-white">Financial Intelligence Feed</h3>
        </div>

        {/* NEWS CATEGORIES */}
        <div className="flex flex-wrap items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-zinc-900">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg px-2.5 py-1.5 font-sans text-[10px] font-bold transition-all cursor-pointer ${activeCategory === cat ? 'bg-indigo-600 text-white shadow' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* RENDER HEADLINES */}
      <div className="space-y-6">
        {filteredNews.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-500 font-sans">
            No news items recorded for your selected category.
          </div>
        ) : (
          filteredNews.map(item => (
            <div 
              key={item.id} 
              className="group relative flex flex-col md:flex-row gap-5 p-4 rounded-xl border border-zinc-900/40 bg-black/10 hover:border-zinc-800 hover:bg-zinc-900/10 transition-all cursor-pointer"
            >
              {/* NEWS CARD ICON ACCENT */}
              <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-900 bg-zinc-950 text-zinc-400 group-hover:border-indigo-500 group-hover:text-indigo-400 transition-colors">
                {item.category === 'Crypto' ? (
                  <Flame className="h-5 w-5" />
                ) : item.category === 'Company' ? (
                  <BookOpen className="h-5 w-5" />
                ) : item.category === 'Federal Reserve' ? (
                  <Globe className="h-5 w-5" />
                ) : (
                  <Newspaper className="h-5 w-5" />
                )}
              </div>

              {/* CORE DESCRIPTION TEXT */}
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 font-sans text-[9px] font-bold text-indigo-400 uppercase tracking-wider">
                    {item.category}
                  </span>
                  <span className="font-mono text-[9px] text-zinc-500 inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {item.time}
                  </span>
                  <span className="font-mono text-[9px] text-zinc-500 inline-flex items-center gap-1">
                    <Tag className="h-3 w-3" /> {item.source}
                  </span>
                </div>

                <h4 className="font-sans text-sm font-bold text-zinc-100 group-hover:text-indigo-400 leading-snug transition-colors">
                  {item.title}
                </h4>

                <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                  {item.summary}
                </p>
                
                {/* Related Assets Tag */}
                {item.relatedSymbols && item.relatedSymbols.length > 0 && (
                  <div className="pt-1.5 flex flex-wrap gap-1.5">
                    {item.relatedSymbols.map(sym => (
                      <span key={sym} className="font-mono text-[9px] font-bold rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-500 border border-zinc-800/60 hover:text-white transition-colors">
                        ${sym}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
